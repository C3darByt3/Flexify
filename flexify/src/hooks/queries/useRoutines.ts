import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { uuid } from "@/utils/uuid";
import supabaseClient from "@/supabase/supabase";
import { useAuth } from "@/providers/AuthProvider";
import { ExerciseDbItem, RoutineExercise, RoutinePlan, SplitType } from "@/types/models";
import { GeneratedRoutineDraft } from "@/services/splitGenerator";

export const ROUTINES_QUERY_KEY = "routines";

function normalizeExerciseRow(row: any): RoutineExercise {
  return {
    id: String(row.id),
    exerciseapiid: row.exerciseapiid ?? null,
    routinekey: String(row.routinekey),
    name: String(row.name ?? ""),
    instructions: String(row.instructions ?? ""),
    gif_url: String(row.gif_url ?? ""),
    body_part: String(row.body_part ?? ""),
    target_muscle: String(row.target_muscle ?? ""),
    secondary_muscles: Array.isArray(row.secondary_muscles) ? row.secondary_muscles : [],
    equipment: String(row.equipment ?? ""),
    sets: Number(row.sets ?? 3),
    reps: Number(row.reps ?? 10),
    weight: Number(row.weight ?? 0),
    rest_seconds: Number(row.rest_seconds ?? 90),
    sort_order: Number(row.sort_order ?? 0),
    notes: String(row.notes ?? ""),
  };
}

export function useRoutinesQuery() {
  const { user } = useAuth();

  return useQuery<RoutinePlan[]>({
    queryKey: [ROUTINES_QUERY_KEY, user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];

      const { data: routines, error } = await supabaseClient
        .from("routine_plans")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!routines || routines.length === 0) return [];

      const routineIds = routines.map((r) => r.id);
      const { data: exercises, error: exError } = await supabaseClient
        .from("exercises")
        .select("*")
        .in("routinekey", routineIds);

      if (exError) throw exError;

      const byRoutine = new Map<string, RoutineExercise[]>();
      for (const row of exercises ?? []) {
        const normalized = normalizeExerciseRow(row);
        const list = byRoutine.get(normalized.routinekey) ?? [];
        list.push(normalized);
        byRoutine.set(normalized.routinekey, list);
      }

      return routines.map((r) => ({
        id: String(r.id),
        user_id: String(r.user_id),
        name: String(r.name ?? "Untitled Routine"),
        description: String(r.description ?? ""),
        split_type: r.split_type ?? "Custom",
        last_performed_at: r.last_performed_at ?? null,
        created_at: r.created_at,
        updated_at: r.updated_at,
        exercises: (byRoutine.get(String(r.id)) ?? []).sort(
          (a, b) => a.sort_order - b.sort_order
        ),
      }));
    },
  });
}

export function useCreateRoutineMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      name: string;
      description?: string;
      split_type?: SplitType | string;
    }) => {
      if (!user?.id) throw new Error("Not signed in");
      const id = uuid();
      const fullPayload = {
        id,
        user_id: user.id,
        name: input.name.trim() || "Untitled Routine",
        description: input.description?.trim() ?? "",
        split_type: input.split_type ?? "Custom",
      };

      const { error } = await supabaseClient.from("routine_plans").insert([fullPayload]);
      if (error) {
        // Fallback if split_type column not migrated yet
        const retry = await supabaseClient.from("routine_plans").insert([
          {
            id,
            user_id: user.id,
            name: fullPayload.name,
            description: fullPayload.description,
          },
        ]);
        if (retry.error) throw retry.error;
      }

      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useUpdateRoutineMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      name?: string;
      description?: string;
      split_type?: SplitType | string;
      last_performed_at?: string;
    }) => {
      const { id, ...patch } = input;
      const { error } = await supabaseClient
        .from("routine_plans")
        .update(patch)
        .eq("id", id);

      if (error) {
        const retry = await supabaseClient
          .from("routine_plans")
          .update({
            ...(patch.name !== undefined ? { name: patch.name } : {}),
            ...(patch.description !== undefined ? { description: patch.description } : {}),
          })
          .eq("id", id);
        if (retry.error) throw retry.error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useDeleteRoutineMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabaseClient.from("routine_plans").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useDuplicateRoutineMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (source: RoutinePlan) => {
      if (!user?.id) throw new Error("Not signed in");
      const newId = uuid();
      const { error } = await supabaseClient.from("routine_plans").insert([
        {
          id: newId,
          user_id: user.id,
          name: `${source.name} (Copy)`,
          description: source.description,
          split_type: source.split_type,
        },
      ]);
      if (error) {
        const retry = await supabaseClient.from("routine_plans").insert([
          {
            id: newId,
            user_id: user.id,
            name: `${source.name} (Copy)`,
            description: source.description,
          },
        ]);
        if (retry.error) throw retry.error;
      }

      if (source.exercises.length > 0) {
        const rows = source.exercises.map((ex, idx) => ({
          id: uuid(),
          exerciseapiid: ex.exerciseapiid,
          routinekey: newId,
          name: ex.name,
          instructions: ex.instructions,
          gif_url: ex.gif_url,
          body_part: ex.body_part,
          target_muscle: ex.target_muscle,
          secondary_muscles: ex.secondary_muscles,
          equipment: ex.equipment,
          sets: ex.sets,
          reps: ex.reps,
          weight: ex.weight,
          rest_seconds: ex.rest_seconds,
          sort_order: idx,
          notes: ex.notes,
        }));
        const exRes = await supabaseClient.from("exercises").insert(rows);
        if (exRes.error) {
          const fallbackRows = source.exercises.map((ex) => ({
            id: uuid(),
            exerciseapiid: ex.exerciseapiid,
            routinekey: newId,
            name: ex.name,
            instructions: ex.instructions,
            sets: ex.sets,
            reps: ex.reps,
            weight: ex.weight,
          }));
          const retryEx = await supabaseClient.from("exercises").insert(fallbackRows);
          if (retryEx.error) throw retryEx.error;
        }
      }

      return newId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useAddExerciseMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      routineId: string;
      exercise: ExerciseDbItem;
      sets: number;
      reps: number;
      weight: number;
      restSeconds: number;
      sortOrder: number;
    }) => {
      const id = uuid();
      const instructionsText = input.exercise.instructions.join("\n");
      const fullRow = {
        id,
        exerciseapiid: input.exercise.id,
        routinekey: input.routineId,
        name: input.exercise.name,
        instructions: instructionsText,
        gif_url: input.exercise.gifUrl,
        body_part: input.exercise.bodyPart,
        target_muscle: input.exercise.targetMuscle,
        secondary_muscles: input.exercise.secondaryMuscles,
        equipment: input.exercise.equipment,
        sets: input.sets,
        reps: input.reps,
        weight: input.weight,
        rest_seconds: input.restSeconds,
        sort_order: input.sortOrder,
        notes: "",
      };

      const { error } = await supabaseClient.from("exercises").insert([fullRow]);
      if (error) {
        const retry = await supabaseClient.from("exercises").insert([
          {
            id,
            exerciseapiid: input.exercise.id,
            routinekey: input.routineId,
            name: input.exercise.name,
            instructions: instructionsText,
            sets: input.sets,
            reps: input.reps,
            weight: input.weight,
          },
        ]);
        if (retry.error) throw retry.error;
      }
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useUpdateExerciseMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      id: string;
      sets?: number;
      reps?: number;
      weight?: number;
      rest_seconds?: number;
      sort_order?: number;
      notes?: string;
    }) => {
      const { id, ...patch } = input;
      const { error } = await supabaseClient.from("exercises").update(patch).eq("id", id);
      if (error) {
        const retry = await supabaseClient
          .from("exercises")
          .update({
            ...(patch.sets !== undefined ? { sets: patch.sets } : {}),
            ...(patch.reps !== undefined ? { reps: patch.reps } : {}),
            ...(patch.weight !== undefined ? { weight: patch.weight } : {}),
          })
          .eq("id", id);
        if (retry.error) throw retry.error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useDeleteExerciseMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabaseClient.from("exercises").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useReorderExercisesMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderedIds: string[]) => {
      await Promise.all(
        orderedIds.map((id, idx) =>
          supabaseClient.from("exercises").update({ sort_order: idx }).eq("id", id)
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}

export function useBulkCreateRoutinesMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (drafts: GeneratedRoutineDraft[]) => {
      if (!user?.id) throw new Error("Not signed in");

      for (const draft of drafts) {
        const routineId = uuid();
        const planRes = await supabaseClient.from("routine_plans").insert([
          {
            id: routineId,
            user_id: user.id,
            name: draft.name,
            description: draft.description,
            split_type: draft.splitType,
          },
        ]);
        if (planRes.error) {
          const retry = await supabaseClient.from("routine_plans").insert([
            {
              id: routineId,
              user_id: user.id,
              name: draft.name,
              description: draft.description,
            },
          ]);
          if (retry.error) throw retry.error;
        }

        if (draft.exercises.length > 0) {
          const rows = draft.exercises.map((item, idx) => ({
            id: uuid(),
            exerciseapiid: item.exercise.id,
            routinekey: routineId,
            name: item.exercise.name,
            instructions: item.exercise.instructions.join("\n"),
            gif_url: item.exercise.gifUrl,
            body_part: item.exercise.bodyPart,
            target_muscle: item.exercise.targetMuscle,
            secondary_muscles: item.exercise.secondaryMuscles,
            equipment: item.exercise.equipment,
            sets: item.sets,
            reps: item.reps,
            weight: 0,
            rest_seconds: item.restSeconds,
            sort_order: idx,
            notes: "",
          }));

          const exRes = await supabaseClient.from("exercises").insert(rows);
          if (exRes.error) {
            const fallback = draft.exercises.map((item) => ({
              id: uuid(),
              exerciseapiid: item.exercise.id,
              routinekey: routineId,
              name: item.exercise.name,
              instructions: item.exercise.instructions.join("\n"),
              sets: item.sets,
              reps: item.reps,
              weight: 0,
            }));
            const retryEx = await supabaseClient.from("exercises").insert(fallback);
            if (retryEx.error) throw retryEx.error;
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROUTINES_QUERY_KEY, user?.id] });
    },
  });
}
