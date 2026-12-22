import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";
import { uuid } from "@/utils/uuid";
import {
  ActiveSet,
  ActiveWorkout,
  ActiveWorkoutExercise,
  ExerciseDbItem,
  RoutinePlan,
} from "@/types/models";

const isServer = Platform.OS === "web" && typeof window === "undefined";

const safeStorage: StateStorage = {
  getItem: async (name) => {
    if (isServer) return null;
    if (Platform.OS === "web") return window.localStorage.getItem(name);
    return AsyncStorage.getItem(name);
  },
  setItem: async (name, value) => {
    if (isServer) return;
    if (Platform.OS === "web") {
      window.localStorage.setItem(name, value);
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    if (isServer) return;
    if (Platform.OS === "web") {
      window.localStorage.removeItem(name);
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};

interface ActiveWorkoutState {
  activeWorkout: ActiveWorkout | null;
  restTimerEndAt: number | null;
  restTimerDuration: number;
  startFromRoutine: (routine: RoutinePlan, defaultRestSeconds?: number) => void;
  startEmptyWorkout: (name?: string) => void;
  addExerciseToWorkout: (exercise: ExerciseDbItem, defaultRestSeconds?: number) => void;
  removeExerciseFromWorkout: (exerciseLocalId: string) => void;
  addSet: (exerciseLocalId: string) => void;
  removeSet: (exerciseLocalId: string, setId: string) => void;
  updateSet: (
    exerciseLocalId: string,
    setId: string,
    patch: Partial<Pick<ActiveSet, "weight" | "reps">>
  ) => void;
  toggleSetComplete: (exerciseLocalId: string, setId: string) => void;
  updateWorkoutMeta: (patch: Partial<Pick<ActiveWorkout, "routineName" | "notes">>) => void;
  startRestTimer: (seconds: number) => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  clearRestTimer: () => void;
  discardWorkout: () => void;
}

export const useActiveWorkoutStore = create<ActiveWorkoutState>()(
  persist(
    (set, get) => ({
      activeWorkout: null,
      restTimerEndAt: null,
      restTimerDuration: 90,

      startFromRoutine: (routine, defaultRestSeconds = 90) => {
        const exercises: ActiveWorkoutExercise[] = (routine.exercises || []).map((ex) => {
          const count = Math.max(1, Math.min(20, Math.round(Number(ex.sets) || 3)));
          const sets: ActiveSet[] = Array.from({ length: count }, () => ({
            id: uuid(),
            weight: ex.weight ? String(ex.weight) : "",
            reps: ex.reps ? String(ex.reps) : "10",
            completed: false,
            previous: ex.weight ? `${ex.weight} × ${ex.reps}` : `${ex.reps} reps`,
          }));
          return {
            id: uuid(),
            exerciseApiId: ex.exerciseapiid ?? null,
            name: ex.name,
            bodyPart: ex.body_part || "",
            targetMuscle: ex.target_muscle || "",
            gifUrl: ex.gif_url || "",
            instructions: ex.instructions || "",
            restSeconds: ex.rest_seconds || defaultRestSeconds,
            sets,
          };
        });

        set({
          activeWorkout: {
            workoutGroupId: uuid(),
            routineId: routine.id,
            routineName: routine.name || "Workout Session",
            startedAt: Date.now(),
            notes: "",
            exercises,
          },
          restTimerEndAt: null,
        });
      },

      startEmptyWorkout: (name = "Quick Workout") => {
        set({
          activeWorkout: {
            workoutGroupId: uuid(),
            routineId: null,
            routineName: name,
            startedAt: Date.now(),
            notes: "",
            exercises: [],
          },
          restTimerEndAt: null,
        });
      },

      addExerciseToWorkout: (exercise, defaultRestSeconds = 90) => {
        const current = get().activeWorkout;
        if (!current) return;

        const newEx: ActiveWorkoutExercise = {
          id: uuid(),
          exerciseApiId: exercise.id,
          name: exercise.name,
          bodyPart: exercise.bodyPart,
          targetMuscle: exercise.targetMuscle,
          gifUrl: exercise.gifUrl,
          instructions: exercise.instructions.join("\n"),
          restSeconds: defaultRestSeconds,
          sets: Array.from({ length: 3 }, () => ({
            id: uuid(),
            weight: "",
            reps: "10",
            completed: false,
          })),
        };

        set({
          activeWorkout: {
            ...current,
            exercises: [...current.exercises, newEx],
          },
        });
      },

      removeExerciseFromWorkout: (exerciseLocalId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.filter((e) => e.id !== exerciseLocalId),
          },
        });
      },

      addSet: (exerciseLocalId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseLocalId) return ex;
              const last = ex.sets[ex.sets.length - 1];
              return {
                ...ex,
                sets: [
                  ...ex.sets,
                  {
                    id: uuid(),
                    weight: last?.weight ?? "",
                    reps: last?.reps ?? "10",
                    completed: false,
                  },
                ],
              };
            }),
          },
        });
      },

      removeSet: (exerciseLocalId, setId) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseLocalId) return ex;
              if (ex.sets.length <= 1) return ex;
              return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
            }),
          },
        });
      },

      updateSet: (exerciseLocalId, setId, patch) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({
          activeWorkout: {
            ...current,
            exercises: current.exercises.map((ex) => {
              if (ex.id !== exerciseLocalId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
              };
            }),
          },
        });
      },

      toggleSetComplete: (exerciseLocalId, setId) => {
        const current = get().activeWorkout;
        if (!current) return;

        let shouldStartRest = false;
        let restDuration = 90;

        const nextExercises = current.exercises.map((ex) => {
          if (ex.id !== exerciseLocalId) return ex;
          restDuration = ex.restSeconds || 90;
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id !== setId) return s;
              const nextCompleted = !s.completed;
              if (nextCompleted) shouldStartRest = true;
              return { ...s, completed: nextCompleted };
            }),
          };
        });

        set({
          activeWorkout: {
            ...current,
            exercises: nextExercises,
          },
          ...(shouldStartRest
            ? {
                restTimerEndAt: Date.now() + restDuration * 1000,
                restTimerDuration: restDuration,
              }
            : {}),
        });
      },

      updateWorkoutMeta: (patch) => {
        const current = get().activeWorkout;
        if (!current) return;
        set({ activeWorkout: { ...current, ...patch } });
      },

      startRestTimer: (seconds) =>
        set({
          restTimerEndAt: Date.now() + seconds * 1000,
          restTimerDuration: seconds,
        }),

      adjustRestTimer: (deltaSeconds) => {
        const endAt = get().restTimerEndAt;
        if (!endAt) return;
        const nextEnd = Math.max(Date.now() + 1000, endAt + deltaSeconds * 1000);
        set({ restTimerEndAt: nextEnd });
      },

      clearRestTimer: () => set({ restTimerEndAt: null }),

      discardWorkout: () => set({ activeWorkout: null, restTimerEndAt: null }),
    }),
    {
      name: "flexify-active-workout-v1",
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
