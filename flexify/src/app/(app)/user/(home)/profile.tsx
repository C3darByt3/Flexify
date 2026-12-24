import React, { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/providers/AuthProvider";
import {
  useProfileQuery,
  useUpdateProfileMutation,
  useUploadAvatarMutation,
} from "@/hooks/queries/useProfile";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useActiveWorkoutStore } from "@/stores/useActiveWorkoutStore";
import { useToastStore } from "@/stores/useToastStore";
import { useTheme } from "@/theme/ThemeProvider";
import {
  ExperienceLevel,
  FitnessGoal,
  ThemeMode,
  WeightUnit,
} from "@/types/models";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Screen,
  TextLink,
} from "@/components/ui";
import { EXERCISE_DATA_URL, PRIVACY_URL, SUPPORT_URL } from "@/constants/links";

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

const REST_PRESETS = [60, 90, 120, 180];

export default function ProfileScreen() {
  const { user, signOut, deleteAccount } = useAuth();
  const { colors, typography, mode, setMode } = useTheme();
  const weightUnit = usePreferencesStore((s) => s.weightUnit);
  const setWeightUnit = usePreferencesStore((s) => s.setWeightUnit);
  const defaultRestSeconds = usePreferencesStore((s) => s.defaultRestSeconds);
  const setDefaultRestSeconds = usePreferencesStore((s) => s.setDefaultRestSeconds);
  const activeWorkout = useActiveWorkoutStore((s) => s.activeWorkout);
  const showToast = useToastStore((s) => s.showToast);

  const { data: profile } = useProfileQuery();
  const updateProfile = useUpdateProfileMutation();
  const uploadAvatar = useUploadAvatarMutation();

  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [goal, setGoal] = useState<FitnessGoal>("hypertrophy");
  const [level, setLevel] = useState<ExperienceLevel>("intermediate");
  const [weeklyGoal, setWeeklyGoal] = useState(4);
  const [signOutConfirm, setSignOutConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? "");
    setAge(profile.age != null ? String(profile.age) : "");
    setHeight(profile.height != null ? String(profile.height) : "");
    setWeight(profile.weight != null ? String(profile.weight) : "");
    setGoal(profile.fitness_goal ?? "hypertrophy");
    setLevel(profile.experience_level ?? "intermediate");
    setWeeklyGoal(profile.weekly_workout_goal ?? 4);
  }, [profile]);

  const handlePickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (!asset.base64) {
        showToast("Could not read image data. Try another photo.", "error");
        return;
      }

      await uploadAvatar.mutateAsync({
        base64: asset.base64,
        mimeType: asset.mimeType || "image/jpeg",
      });
      showToast("Profile photo updated!", "success");
    } catch (e: any) {
      showToast(e?.message || "Failed to upload avatar", "error");
    }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile.mutateAsync({
        full_name: fullName.trim(),
        age: age ? Number(age) : null,
        height: height ? Number(height) : null,
        weight: weight ? Number(weight) : null,
        fitness_goal: goal,
        experience_level: level,
        weekly_workout_goal: weeklyGoal,
        preferred_unit: weightUnit,
      });
      showToast("Profile saved!", "success");
    } catch (e: any) {
      showToast(e?.message || "Failed to save profile", "error");
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const result = await deleteAccount();
      router.replace("/auth");
      if (result === "deleted") {
        showToast("Your account was deleted.", "success");
      } else {
        showToast("Your session ended. Sign in again to check your account.", "info");
      }
    } catch (e: any) {
      showToast(e?.message || "Failed to delete account", "error");
    } finally {
      setDeleting(false);
      setDeleteConfirm(false);
    }
  };

  const initials = (fullName || user?.email || "F")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Screen
      scroll
      edges={["top"]}
      contentContainerStyle={[
        styles.content,
        activeWorkout ? { paddingBottom: 110 } : undefined,
      ]}
    >
      <Text style={[typography.h1, { color: colors.text }]}>Profile</Text>

      {/* Avatar & Identity Card */}
      <Card style={styles.identityCard}>
        <Pressable onPress={handlePickAvatar} style={styles.avatarWrap}>
          <View
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.primarySoft, borderColor: colors.primary },
            ]}
          >
            {profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatarImg} />
            ) : (
              <Text style={[styles.initials, { color: colors.primary }]}>{initials}</Text>
            )}
          </View>
          <View style={[styles.cameraBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="camera" size={14} color="#FFFFFF" />
          </View>
        </Pressable>

        <View style={styles.identityMeta}>
          <Text style={[typography.h2, { color: colors.text }]} numberOfLines={1}>
            {fullName || "Flexify Athlete"}
          </Text>
          <Text style={[typography.bodySmall, { color: colors.textSecondary }]} numberOfLines={1}>
            {user?.email}
          </Text>
          <View style={styles.chipRow}>
            <Badge label={GOALS.find((g) => g.id === goal)?.label ?? goal} tone="primary" />
            <Badge label={`${weeklyGoal}d / wk`} tone="info" />
          </View>
        </View>
      </Card>

      {/* Body Stats & Goals */}
      <Card style={styles.sectionCard}>
        <Text style={[typography.h3, { color: colors.text }]}>Body Stats & Goals</Text>

        <Input
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your name"
        />

        <View style={styles.row3}>
          <View style={{ flex: 1 }}>
            <Input
              label="Age"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="25"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label={weightUnit === "lbs" ? "Height (in)" : "Height (cm)"}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholder={weightUnit === "lbs" ? "70" : "178"}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label={`Weight (${weightUnit})`}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder={weightUnit === "lbs" ? "175" : "80"}
            />
          </View>
        </View>

        <View style={styles.fieldBlock}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            PRIMARY GOAL
          </Text>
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

        <View style={styles.fieldBlock}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            EXPERIENCE LEVEL
          </Text>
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

        <View style={styles.fieldBlock}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            WEEKLY WORKOUT GOAL ({weeklyGoal} DAYS)
          </Text>
          <View style={styles.chipRow}>
            {[2, 3, 4, 5, 6, 7].map((d) => (
              <Badge
                key={d}
                label={`${d}d`}
                selected={weeklyGoal === d}
                onPress={() => setWeeklyGoal(d)}
              />
            ))}
          </View>
        </View>

        <Button
          title="Save Profile"
          fullWidth
          loading={updateProfile.isPending}
          onPress={handleSaveProfile}
        />
      </Card>

      {/* App Preferences */}
      <Card style={styles.sectionCard}>
        <Text style={[typography.h3, { color: colors.text }]}>Preferences</Text>

        <View style={styles.prefRow}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Theme</Text>
          <View style={styles.chipRow}>
            {(["dark", "light", "system"] as ThemeMode[]).map((t) => (
              <Badge
                key={t}
                label={t}
                selected={mode === t}
                onPress={() => setMode(t)}
              />
            ))}
          </View>
        </View>

        <View style={styles.prefRow}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Weight Unit</Text>
          <View style={styles.chipRow}>
            {(["lbs", "kg"] as WeightUnit[]).map((u) => (
              <Badge
                key={u}
                label={u.toUpperCase()}
                selected={weightUnit === u}
                onPress={() => setWeightUnit(u)}
              />
            ))}
          </View>
        </View>

        <View style={styles.prefRow}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Default Rest</Text>
          <View style={styles.chipRow}>
            {REST_PRESETS.map((sec) => (
              <Badge
                key={sec}
                label={`${sec}s`}
                selected={defaultRestSeconds === sec}
                onPress={() => setDefaultRestSeconds(sec)}
              />
            ))}
          </View>
        </View>
      </Card>

      {/* Help & About */}
      <Card style={styles.sectionCard}>
        <Text style={[typography.h3, { color: colors.text }]}>Help & About</Text>
        <TextLink title="Privacy Policy" url={PRIVACY_URL} style={styles.linkRow} />
        <TextLink title="Support" url={SUPPORT_URL} style={styles.linkRow} />
        <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
          Flexify isn't medical advice. Check with a doctor before starting a new exercise program.
        </Text>
        <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
          Exercise data by <TextLink title="AscendAPI" url={EXERCISE_DATA_URL} />
        </Text>
      </Card>

      {/* Quick Tools & Account */}
      <Card style={styles.sectionCard}>
        <Button
          title="Open Smart Split Builder"
          variant="secondary"
          fullWidth
          onPress={() => router.push("/(app)/user/generate-split")}
          leftIcon={<Ionicons name="sparkles" size={16} color={colors.primary} />}
        />
        <Button
          title="Sign Out"
          variant="outline"
          fullWidth
          onPress={() => setSignOutConfirm(true)}
          textStyle={{ color: colors.danger }}
          leftIcon={<Ionicons name="log-out-outline" size={18} color={colors.danger} />}
        />
        <Button
          title="Delete Account"
          variant="ghost"
          fullWidth
          onPress={() => setDeleteConfirm(true)}
          textStyle={{ color: colors.danger }}
          leftIcon={<Ionicons name="trash-outline" size={18} color={colors.danger} />}
        />
      </Card>

      <ConfirmDialog
        visible={signOutConfirm}
        title="Sign Out?"
        message="You can sign back in anytime to access your routines and workout history."
        confirmLabel="Sign Out"
        destructive
        onCancel={() => setSignOutConfirm(false)}
        onConfirm={async () => {
          setSignOutConfirm(false);
          await signOut();
          router.replace("/auth");
        }}
      />

      <ConfirmDialog
        visible={deleteConfirm}
        title="Delete Account?"
        message="This permanently deletes your profile, routines, workout history and photo. This can't be undone."
        confirmLabel="Delete Account"
        destructive
        loading={deleting}
        onCancel={() => setDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
    gap: 16,
  },
  identityCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarWrap: {
    position: "relative",
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  initials: {
    fontSize: 24,
    fontWeight: "800",
  },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  identityMeta: {
    flex: 1,
    gap: 4,
  },
  sectionCard: {
    gap: 14,
  },
  row3: {
    flexDirection: "row",
    gap: 10,
  },
  fieldBlock: {
    gap: 8,
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  linkRow: {
    fontSize: 15,
    paddingVertical: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});
