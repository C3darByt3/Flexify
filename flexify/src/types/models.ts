export type ThemeMode = "dark" | "light" | "system";
export type WeightUnit = "lbs" | "kg";
export type FitnessGoal = "hypertrophy" | "strength" | "fat_loss" | "general";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type SplitType =
  | "Push"
  | "Pull"
  | "Legs"
  | "Upper"
  | "Lower"
  | "Full Body"
  | "Cardio"
  | "Custom";

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  fitness_goal: FitnessGoal;
  experience_level: ExperienceLevel;
  weekly_workout_goal: number;
  preferred_unit: WeightUnit;
  created_at?: string;
  updated_at?: string;
}

export interface RoutineExercise {
  id: string;
  exerciseapiid: string | null;
  routinekey: string;
  name: string;
  instructions: string;
  gif_url: string;
  body_part: string;
  target_muscle: string;
  secondary_muscles: string[];
  equipment: string;
  sets: number;
  reps: number;
  weight: number;
  rest_seconds: number;
  sort_order: number;
  notes: string;
}

export interface RoutinePlan {
  id: string;
  user_id: string;
  name: string;
  description: string;
  split_type: SplitType | string;
  last_performed_at: string | null;
  created_at?: string;
  updated_at?: string;
  exercises: RoutineExercise[];
}

export interface SetDetail {
  setNumber: number;
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutSessionRow {
  id: number;
  user_id: string;
  routine_plans_id: string | null;
  workout_group_id: string | null;
  routine_name: string;
  date: string;
  start_time: string;
  end_time: string;
  duration_seconds: number;
  name: string;
  body_part: string;
  sets: number;
  reps: number;
  weight: number;
  set_details: SetDetail[];
  notes: string;
}

export interface GroupedWorkout {
  groupId: string;
  routineId: string | null;
  routineName: string;
  date: string;
  dateKey: string; // YYYY-MM-DD
  durationSeconds: number;
  totalVolume: number;
  totalSets: number;
  exercises: WorkoutSessionRow[];
}

export interface BodyMetric {
  id: string;
  user_id: string;
  weight: number;
  recorded_at: string;
}

export interface ExerciseDbItem {
  id: string;
  name: string;
  gifUrl: string;
  bodyPart: string;
  bodyParts: string[];
  targetMuscle: string;
  secondaryMuscles: string[];
  equipment: string;
  instructions: string[];
}

export interface ActiveSet {
  id: string;
  weight: string;
  reps: string;
  completed: boolean;
  previous?: string;
}

export interface ActiveWorkoutExercise {
  id: string;
  exerciseApiId: string | null;
  name: string;
  bodyPart: string;
  targetMuscle: string;
  gifUrl: string;
  instructions: string;
  restSeconds: number;
  sets: ActiveSet[];
}

export interface ActiveWorkout {
  workoutGroupId: string;
  routineId: string | null;
  routineName: string;
  startedAt: number; // epoch ms
  notes: string;
  exercises: ActiveWorkoutExercise[];
}
