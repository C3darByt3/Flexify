import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import supabaseClient from "@/supabase/supabase";
import { useAuth } from "@/providers/AuthProvider";
import { ActiveWorkout, SetDetail, WorkoutSessionRow } from "@/types/models";
import { ROUTINES_QUERY_KEY } from "./useRoutines";

export const SESSIONS_QUERY_KEY = "workout_sessions";

export function useWorkoutSessionsQuery() {
  const { user } = useAuth();

  return useQuery<WorkoutSessionRow[]>({
    queryKey: [SESSIONS_QUERY_KEY, user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabaseClient
        .from("routine_sessions")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(500);

      if (error) throw error;
      return (data ?? []).map((row: any) => ({
        id: Number(row.id),
        user_id: String(row.user_id),
        routine_plans_id: row.routine_plans_id ?? null,
        workout_group_id: row.workout_group_id ?? null,
        routine_name: String(row.routine_name ?? ""),
        date: row.date ?? row.start_time ?? new Date().toISOString(),
        start_time: row.start_time ?? row.date ?? new Date().toISOString(),
        end_time: row.end_time ?? row.date ?? new Date().toISOString(),
        duration_seconds: Number(row.duration_seconds ?? 0),
        name: String(row.name ?? ""),
        body_part: String(row.body_part ?? ""),
        sets: Number(row.sets ?? 0),
        reps: Number(row.reps ?? 0),
        weight: Number(row.weight ?? 0),
        set_details: Array.isArray(row.set_details) ? row.set_details : [],
        notes: String(row.notes ?? ""),
      }));
    },
  });
}

export function useLogWorkoutMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (workout: ActiveWorkout) => {
      if (!user?.id) throw new Error("Not signed in");
      const nowIso = new Date().toISOString();
      const startIso = new Date(workout.startedAt).toISOString();
      const durationSeconds = Math.max(1, Math.floor((Date.now() - workout.startedAt) / 1000));

      const rowsToInsert = workout.exercises
        .map((ex) => {
          const details: SetDetail[] = ex.sets.map((s, idx) => ({
            setNumber: idx + 1,
            weight: Number(s.weight) || 0,
            reps: Number(s.reps) || 0,
            completed: s.completed,
          }));
          const completed = details.filter((d) => d.completed);
          const effectiveSets = completed.length > 0 ? completed : details;
          const topWeight = Math.max(0, ...effectiveSets.map((s) => s.weight));
          const avgReps =
            effectiveSets.length > 0
              ? Math.round(
                  effectiveSets.reduce((sum, s) => sum + s.reps, 0) / effectiveSets.length
                )
              : 0;

          return {
            user_id: user.id,
            routine_plans_id: workout.routineId,
            workout_group_id: workout.workoutGroupId,
            routine_name: workout.routineName,
            date: nowIso,
            start_time: startIso,
            end_time: nowIso,
            duration_seconds: durationSeconds,
            name: ex.name,
            body_part: ex.bodyPart,
            sets: completed.length > 0 ? completed.length : details.length,
            reps: avgReps,
            weight: topWeight,
            set_details: details,
            notes: workout.notes,
          };
        })
        .filter((r) => r.sets > 0);

      if (rowsToInsert.length === 0) {
        throw new Error("Add at least one exercise to log this workout.");
      }

      const { error } = await supabaseClient.from("routine_sessions").insert(rowsToInsert);
      if (error) {
        // Fallback if database hasn't been migrated with new columns yet
        const legacyRows = rowsToInsert.map((r) => ({
          id: Math.floor(Date.now() % 1000000000) + Math.floor(Math.random() * 1000),
          user_id: r.user_id,
          routine_plans_id: r.routine_plans_id,
          start_time: r.start_time,
          end_time: r.end_time,
          name: r.name,
          sets: r.sets,
          reps: r.reps,
          weight: r.weight,
        }));
        const retry = await supabaseClient.from("routine_sessions").insert(legacyRows);
        if (retry.error) throw retry.error;
      }

      if (workout.routineId) {
        await supabaseClient
          .from("routine_plans")
          .update({ last_performed_at: nowIso })
          .eq("id", workout.routineId);
      }

      return { durationSeconds, exercisesCount: rowsToInsert.length };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SESSIONS_QUERY_KEY, user?.id] });
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}
