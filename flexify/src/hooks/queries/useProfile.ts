import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decode } from "base64-arraybuffer";
import supabaseClient from "@/supabase/supabase";
import { useAuth } from "@/providers/AuthProvider";
import { removeOldAvatars } from "@/services/avatarStorage";
import { Profile } from "@/types/models";

export const PROFILE_QUERY_KEY = "profile";

export function useProfileQuery() {
  const { user } = useAuth();

  return useQuery<Profile | null>({
    queryKey: [PROFILE_QUERY_KEY, user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.warn("Profile query error:", error.message);
      }

      const meta = user.user_metadata ?? {};
      return {
        id: user.id,
        full_name: data?.full_name ?? meta.full_name ?? "",
        avatar_url: data?.avatar_url ?? null,
        age: data?.age != null ? Number(data.age) : meta.age ? Number(meta.age) : null,
        height:
          data?.height != null ? Number(data.height) : meta.height ? Number(meta.height) : null,
        weight:
          data?.weight != null ? Number(data.weight) : meta.weight ? Number(meta.weight) : null,
        fitness_goal: data?.fitness_goal ?? meta.fitness_goal ?? "hypertrophy",
        experience_level: data?.experience_level ?? meta.experience_level ?? "intermediate",
        weekly_workout_goal: Number(data?.weekly_workout_goal ?? meta.weekly_workout_goal ?? 4),
        preferred_unit: data?.preferred_unit ?? meta.preferred_unit ?? "lbs",
        created_at: data?.created_at ?? user.created_at,
        updated_at: data?.updated_at,
      };
    },
  });
}

export function useUpdateProfileMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patch: Partial<Profile>) => {
      if (!user?.id) throw new Error("Not signed in");
      const payload = {
        id: user.id,
        ...patch,
      };

      const { data, error } = await supabaseClient
        .from("profiles")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        // Fallback if database hasn't been migrated with new columns yet
        const basePayload = {
          id: user.id,
          full_name: patch.full_name,
          avatar_url: patch.avatar_url,
          age: patch.age,
          height: patch.height,
          weight: patch.weight,
        };
        const retry = await supabaseClient
          .from("profiles")
          .upsert(basePayload, { onConflict: "id" })
          .select()
          .single();
        if (retry.error) throw retry.error;
        return retry.data;
      }

      if (patch.full_name !== undefined) {
        await supabaseClient.auth.updateUser({
          data: { full_name: patch.full_name },
        });
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY, user?.id] });
    },
  });
}

export function useUploadAvatarMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      base64,
      mimeType = "image/jpeg",
    }: {
      base64: string;
      mimeType?: string;
    }) => {
      if (!user?.id) throw new Error("Not signed in");
      const ext = mimeType.includes("png") ? "png" : "jpg";
      const filePath = `${user.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabaseClient.storage
        .from("avatars")
        .upload(filePath, decode(base64), {
          contentType: mimeType,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabaseClient.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;

      const { error: profileError } = await supabaseClient
        .from("profiles")
        .upsert({ id: user.id, avatar_url: publicUrl }, { onConflict: "id" });

      if (profileError) throw profileError;

      await removeOldAvatars(user.id, filePath);

      return publicUrl;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROFILE_QUERY_KEY, user?.id] });
    },
  });
}
