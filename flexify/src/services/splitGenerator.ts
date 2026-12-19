import { ExperienceLevel, ExerciseDbItem, FitnessGoal, SplitType } from "@/types/models";
import { fetchExercisesPage } from "./exerciseDbApi";

export type SplitPresetId = "ppl" | "upper_lower" | "full_body" | "bro_split" | "bodyweight";
export type EquipmentAccess = "full_gym" | "dumbbells" | "bodyweight";

export interface SplitPresetInfo {
  id: SplitPresetId;
  title: string;
  subtitle: string;
  daysPerWeek: number;
  badge: string;
  days: Array<{
    name: string;
    splitType: SplitType;
    description: string;
    slots: Array<{ bodyPart: string; count: number }>;
  }>;
}

export const SPLIT_PRESETS: SplitPresetInfo[] = [
  {
    id: "ppl",
    title: "Push / Pull / Legs",
    subtitle: "Classic 3-day or 6-day hypertrophy split grouping push, pull, and lower body.",
    daysPerWeek: 3,
    badge: "Most Popular",
    days: [
      {
        name: "Push Day",
        splitType: "Push",
        description: "Chest, shoulders, and triceps focused pressing session.",
        slots: [
          { bodyPart: "chest", count: 2 },
          { bodyPart: "shoulders", count: 2 },
          { bodyPart: "upper arms", count: 1 },
        ],
      },
      {
        name: "Pull Day",
        splitType: "Pull",
        description: "Back thickness, lats, rear delts, and biceps.",
        slots: [
          { bodyPart: "back", count: 3 },
          { bodyPart: "upper arms", count: 2 },
        ],
      },
      {
        name: "Leg Day",
        splitType: "Legs",
        description: "Quads, hamstrings, glutes, calves, and core stability.",
        slots: [
          { bodyPart: "upper legs", count: 3 },
          { bodyPart: "lower legs", count: 1 },
          { bodyPart: "waist", count: 1 },
        ],
      },
    ],
  },
  {
    id: "upper_lower",
    title: "Upper / Lower",
    subtitle: "Balanced 4-day split alternating upper and lower body for strength & size.",
    daysPerWeek: 4,
    badge: "Balanced",
    days: [
      {
        name: "Upper Body A",
        splitType: "Upper",
        description: "Compound upper body push and pull movements.",
        slots: [
          { bodyPart: "chest", count: 2 },
          { bodyPart: "back", count: 2 },
          { bodyPart: "shoulders", count: 1 },
          { bodyPart: "upper arms", count: 1 },
        ],
      },
      {
        name: "Lower Body A",
        splitType: "Lower",
        description: "Lower body strength, calves, and trunk bracing.",
        slots: [
          { bodyPart: "upper legs", count: 3 },
          { bodyPart: "lower legs", count: 1 },
          { bodyPart: "waist", count: 1 },
        ],
      },
    ],
  },
  {
    id: "full_body",
    title: "Full Body 3×",
    subtitle: "Efficient 3-day total-body sessions great for busy schedules or beginners.",
    daysPerWeek: 3,
    badge: "Efficient",
    days: [
      {
        name: "Full Body Strength",
        splitType: "Full Body",
        description: "Hit every major muscle group in one focused session.",
        slots: [
          { bodyPart: "upper legs", count: 2 },
          { bodyPart: "chest", count: 1 },
          { bodyPart: "back", count: 1 },
          { bodyPart: "shoulders", count: 1 },
          { bodyPart: "waist", count: 1 },
        ],
      },
      {
        name: "Full Body Hypertrophy",
        splitType: "Full Body",
        description: "Higher volume total-body workout for muscular endurance and growth.",
        slots: [
          { bodyPart: "back", count: 2 },
          { bodyPart: "chest", count: 1 },
          { bodyPart: "upper legs", count: 1 },
          { bodyPart: "upper arms", count: 1 },
          { bodyPart: "waist", count: 1 },
        ],
      },
    ],
  },
  {
    id: "bro_split",
    title: "5-Day Body Part Split",
    subtitle: "High-volume dedicated days for Chest, Back, Legs, Shoulders, and Arms.",
    daysPerWeek: 5,
    badge: "High Volume",
    days: [
      {
        name: "Chest Day",
        splitType: "Push",
        description: "Targeted chest volume from multiple angles.",
        slots: [{ bodyPart: "chest", count: 5 }],
      },
      {
        name: "Back Day",
        splitType: "Pull",
        description: "Vertical and horizontal pulls for width and thickness.",
        slots: [{ bodyPart: "back", count: 5 }],
      },
      {
        name: "Leg Day",
        splitType: "Legs",
        description: "Complete lower body training.",
        slots: [
          { bodyPart: "upper legs", count: 4 },
          { bodyPart: "lower legs", count: 1 },
        ],
      },
      {
        name: "Shoulders & Core",
        splitType: "Upper",
        description: "Deltoid development and abdominal work.",
        slots: [
          { bodyPart: "shoulders", count: 3 },
          { bodyPart: "waist", count: 2 },
        ],
      },
      {
        name: "Arms Day",
        splitType: "Upper",
        description: "Biceps, triceps, and forearms.",
        slots: [
          { bodyPart: "upper arms", count: 4 },
          { bodyPart: "lower arms", count: 1 },
        ],
      },
    ],
  },
  {
    id: "bodyweight",
    title: "Home Bodyweight",
    subtitle: "Zero equipment required — train anywhere using bodyweight movements.",
    daysPerWeek: 3,
    badge: "No Equipment",
    days: [
      {
        name: "Bodyweight Upper & Core",
        splitType: "Upper",
        description: "No-equipment upper body strength and core circuit.",
        slots: [
          { bodyPart: "chest", count: 2 },
          { bodyPart: "back", count: 1 },
          { bodyPart: "waist", count: 2 },
        ],
      },
      {
        name: "Bodyweight Lower & Conditioning",
        splitType: "Lower",
        description: "Lower body endurance and athletic conditioning.",
        slots: [
          { bodyPart: "upper legs", count: 3 },
          { bodyPart: "cardio", count: 2 },
        ],
      },
    ],
  },
];

export interface GeneratedRoutineDraft {
  name: string;
  description: string;
  splitType: SplitType;
  exercises: Array<{
    exercise: ExerciseDbItem;
    sets: number;
    reps: number;
    restSeconds: number;
  }>;
}

function getPrescription(goal: FitnessGoal, level: ExperienceLevel) {
  const extraSet = level === "advanced" ? 1 : 0;
  switch (goal) {
    case "strength":
      return { sets: 4 + extraSet, reps: 5, restSeconds: 150 };
    case "fat_loss":
      return { sets: 3, reps: 15, restSeconds: 60 };
    case "general":
      return { sets: 3, reps: 12, restSeconds: 75 };
    case "hypertrophy":
    default:
      return { sets: 3 + extraSet, reps: 10, restSeconds: 90 };
  }
}

export async function generateSplitDrafts(options: {
  presetId: SplitPresetId;
  goal: FitnessGoal;
  level: ExperienceLevel;
  equipment: EquipmentAccess;
}): Promise<GeneratedRoutineDraft[]> {
  const preset = SPLIT_PRESETS.find((p) => p.id === options.presetId) ?? SPLIT_PRESETS[0];
  const prescription = getPrescription(options.goal, options.level);

  const equipmentFilter =
    options.presetId === "bodyweight" || options.equipment === "bodyweight"
      ? "bodyweight"
      : options.equipment === "dumbbells"
      ? "dumbbell"
      : undefined;

  // Gather unique body parts to minimize API calls
  const uniqueBodyParts = Array.from(
    new Set(preset.days.flatMap((d) => d.slots.map((s) => s.bodyPart)))
  );

  const poolByBodyPart: Record<string, ExerciseDbItem[]> = {};

  await Promise.all(
    uniqueBodyParts.map(async (bp) => {
      try {
        const res = await fetchExercisesPage({
          bodyPart: bp,
          equipment: equipmentFilter,
          limit: 20,
        });
        if (res.items.length >= 3) {
          poolByBodyPart[bp] = res.items;
        } else {
          // Fallback without strict equipment filter if pool is too small
          const fallback = await fetchExercisesPage({ bodyPart: bp, limit: 20 });
          poolByBodyPart[bp] = [...res.items, ...fallback.items];
        }
      } catch {
        poolByBodyPart[bp] = [];
      }
    })
  );

  const usedGlobalIds = new Set<string>();

  return preset.days.map((day) => {
    const picked: GeneratedRoutineDraft["exercises"] = [];

    for (const slot of day.slots) {
      const pool = poolByBodyPart[slot.bodyPart] ?? [];
      let added = 0;

      for (const item of pool) {
        if (added >= slot.count) break;
        if (usedGlobalIds.has(item.id)) continue;
        usedGlobalIds.add(item.id);
        picked.push({
          exercise: item,
          sets: prescription.sets,
          reps: prescription.reps,
          restSeconds: prescription.restSeconds,
        });
        added++;
      }

      // If we ran out of unused exercises, allow reusing from pool
      if (added < slot.count) {
        for (const item of pool) {
          if (added >= slot.count) break;
          if (picked.some((p) => p.exercise.id === item.id)) continue;
          picked.push({
            exercise: item,
            sets: prescription.sets,
            reps: prescription.reps,
            restSeconds: prescription.restSeconds,
          });
          added++;
        }
      }
    }

    return {
      name: day.name,
      description: day.description,
      splitType: day.splitType,
      exercises: picked,
    };
  });
}
