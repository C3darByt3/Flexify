import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { z } from "zod";
import supabaseClient from "@/supabase/supabase";
import { Badge, Button, Card, Input, Screen, TextLink } from "@/components/ui";
import { PRIVACY_URL } from "@/constants/links";
import { useTheme } from "@/theme/ThemeProvider";
import { useToastStore } from "@/stores/useToastStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { ExperienceLevel, FitnessGoal, WeightUnit } from "@/types/models";

const step1Schema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const GOALS: Array<{ id: FitnessGoal; label: string; desc: string }> = [
  { id: "hypertrophy", label: "Build Muscle", desc: "Moderate reps (8–12) & volume" },
  { id: "strength", label: "Get Stronger", desc: "Heavier loads (4–6 reps)" },
  { id: "fat_loss", label: "Lean Out", desc: "Higher reps & shorter rest" },
  { id: "general", label: "General Fitness", desc: "Balanced health & conditioning" },
];

const LEVELS: Array<{ id: ExperienceLevel; label: string }> = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export default function CreateAccountScreen() {
  const { colors, typography, radius } = useTheme();
  const showToast = useToastStore((s) => s.showToast);
  const setWeightUnitPref = usePreferencesStore((s) => s.setWeightUnit);

  const [step, setStep] = useState<1 | 2>(1);

  // Step 1
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  // Step 2
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState<WeightUnit>("lbs");
  const [goal, setGoal] = useState<FitnessGoal>("hypertrophy");
  const [level, setLevel] = useState<ExperienceLevel>("intermediate");
  const [weeklyGoal, setWeeklyGoal] = useState(4);

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleNextStep = () => {
    const parsed = step1Schema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: flat.fullName?.[0],
        email: flat.email?.[0],
        password: flat.password?.[0],
        confirmPassword: flat.confirmPassword?.[0],
      });
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleCompleteSignUp = async () => {
    setServerError(null);
    setLoading(true);
    try {
      setWeightUnitPref(unit);
      const { data, error } = await supabaseClient.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            age: age ? Number(age) : null,
            height: height ? Number(height) : null,
            weight: weight ? Number(weight) : null,
            fitness_goal: goal,
            experience_level: level,
            weekly_workout_goal: weeklyGoal,
            preferred_unit: unit,
          },
        },
      });

      if (error) {
        setServerError(error.message);
        return;
      }

      if (!data.session) {
        showToast("Account created! Check your email to verify, then sign in.", "info");
        router.replace("/auth/sign-in");
        return;
      }

      showToast("Account ready! Let's build your first split.", "success");
      router.replace("/(app)/user/(home)");
    } catch (e: any) {
      setServerError(e?.message || "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <Pressable
          onPress={() => (step === 2 ? setStep(1) : router.back())}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View style={styles.stepTrack}>
          <View
            style={[
              styles.stepBar,
              { backgroundColor: colors.primary, borderRadius: radius.full },
            ]}
          />
          <View
            style={[
              styles.stepBar,
              {
                backgroundColor: step === 2 ? colors.primary : colors.border,
                borderRadius: radius.full,
              },
            ]}
          />
        </View>

        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Step {step}/2
        </Text>
      </View>

      {step === 1 ? (
        <>
          <View style={styles.header}>
            <Text style={[typography.display, { color: colors.text }]}>Create account</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Sync your workouts, PRs, and splits securely in the cloud.
            </Text>
          </View>

          <Card style={styles.formCard}>
            <Input
              label="Full Name"
              placeholder="Alex Rivera"
              leftIcon="person-outline"
              value={fullName}
              onChangeText={setFullName}
              error={errors.fullName}
            />
            <Input
              label="Email"
              placeholder="alex@example.com"
              leftIcon="mail-outline"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email}
            />
            <Input
              label="Password"
              placeholder="At least 6 characters"
              leftIcon="lock-closed-outline"
              isPassword
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              error={errors.password}
            />
            <Input
              label="Confirm Password"
              placeholder="Re-enter password"
              leftIcon="shield-checkmark-outline"
              isPassword
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              autoCapitalize="none"
              error={errors.confirmPassword}
            />

            <Button
              title="Continue"
              size="lg"
              fullWidth
              onPress={handleNextStep}
              rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
            />
          </Card>

          <View style={styles.bottomRow}>
            <Text style={{ color: colors.textSecondary }}>Already have an account? </Text>
            <Pressable onPress={() => router.replace("/auth/sign-in")}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>Sign In</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={[typography.display, { color: colors.text }]}>Your profile</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Tailor your weekly goals and recommended workout splits.
            </Text>
          </View>

          <Card style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.h3, { color: colors.text }]}>Weight Unit</Text>
              <View style={styles.chipRow}>
                {(["lbs", "kg"] as WeightUnit[]).map((u) => (
                  <Badge
                    key={u}
                    label={u.toUpperCase()}
                    selected={unit === u}
                    onPress={() => setUnit(u)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.row3}>
              <View style={styles.col}>
                <Input
                  label="Age"
                  placeholder="24"
                  keyboardType="numeric"
                  value={age}
                  onChangeText={setAge}
                />
              </View>
              <View style={styles.col}>
                <Input
                  label={unit === "lbs" ? "Height (in)" : "Height (cm)"}
                  placeholder={unit === "lbs" ? "70" : "178"}
                  keyboardType="numeric"
                  value={height}
                  onChangeText={setHeight}
                />
              </View>
              <View style={styles.col}>
                <Input
                  label={`Weight (${unit})`}
                  placeholder={unit === "lbs" ? "175" : "80"}
                  keyboardType="numeric"
                  value={weight}
                  onChangeText={setWeight}
                />
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={[typography.h3, { color: colors.text }]}>Primary Goal</Text>
              <View style={styles.goalGrid}>
                {GOALS.map((g) => {
                  const active = goal === g.id;
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() => setGoal(g.id)}
                      style={[
                        styles.goalTile,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.surfaceMuted,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: radius.md,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.goalLabel,
                          { color: active ? colors.primary : colors.text },
                        ]}
                      >
                        {g.label}
                      </Text>
                      <Text style={[styles.goalDesc, { color: colors.textSecondary }]}>
                        {g.desc}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={[typography.h3, { color: colors.text }]}>Experience Level</Text>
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

            <View style={styles.sectionBlock}>
              <Text style={[typography.h3, { color: colors.text }]}>
                Weekly Target: {weeklyGoal} days / week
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

            {serverError ? (
              <View
                style={[
                  styles.errorBanner,
                  { backgroundColor: colors.dangerSoft, borderRadius: radius.md },
                ]}
              >
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={[styles.errorText, { color: colors.danger }]}>{serverError}</Text>
              </View>
            ) : null}

            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              See how we handle your data in our{" "}
              <TextLink title="Privacy Policy" url={PRIVACY_URL} />.
            </Text>

            <Button
              title="Complete Sign Up"
              size="lg"
              fullWidth
              loading={loading}
              onPress={handleCompleteSignUp}
            />
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 12,
    gap: 20,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepTrack: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
  },
  stepBar: {
    flex: 1,
    height: 5,
  },
  header: {
    gap: 6,
  },
  formCard: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionBlock: {
    gap: 10,
  },
  row3: {
    flexDirection: "row",
    gap: 10,
  },
  col: {
    flex: 1,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  goalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  goalTile: {
    width: "48%",
    flexGrow: 1,
    borderWidth: 1.5,
    padding: 12,
    gap: 3,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  goalDesc: {
    fontSize: 12,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
});
