import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import supabaseClient from "@/supabase/supabase";
import { useAuth } from "@/providers/AuthProvider";
import { BodyMetric } from "@/types/models";
import { PROFILE_QUERY_KEY } from "./useProfile";

export const BODY_METRICS_QUERY_KEY = "body_metrics";

export function useBodyMetricsQuery() {
  const { user } = useAuth();

  return useQuery<BodyMetric[]>({
    queryKey: [BODY_METRICS_QUERY_KEY, user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabaseClient
        .from("body_metrics")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: true })
        .limit(100);

      if (error) {
        // Gracefully return empty if table hasn't been created yet
        console.warn("body_metrics query skipped:", error.message);
        return [];
      }

      return (data ?? []).map((row: any) => ({
        id: String(row.id),
        user_id: String(row.user_id),
        weight: Number(row.weight),
        recorded_at: row.recorded_at,
      }));
    },
  });
}

export function useLogBodyWeightMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (weight: number) => {
      if (!user?.id) throw new Error("Not signed in");
      const { error } = await supabaseClient
        .from("body_metrics")
        .insert([{ user_id: user.id, weight }]);

      if (error) throw error;

      await supabaseClient
        .from("profiles")
        .upsert({ id: user.id, weight }, { onConflict: "id" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BODY_METRICS_QUERY_KEY, user?.id] });
      queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY, user?.id] });
    },
  });
}
