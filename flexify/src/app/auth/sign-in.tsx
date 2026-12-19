import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { z } from "zod";
import supabaseClient from "@/supabase/supabase";
import { Button, Card, Input, Screen } from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";
import { useToastStore } from "@/stores/useToastStore";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function SignInScreen() {
  const { colors, typography, radius } = useTheme();
  const showToast = useToastStore((s) => s.showToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleSignIn = async () => {
    setServerError(null);
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({ email: flat.email?.[0], password: flat.password?.[0] });
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error || !data.session) {
        setServerError(error?.message || "Invalid email or password.");
        return;
      }

      showToast("Welcome back!", "success");
      router.replace("/(app)/user/(home)");
    } catch (e: any) {
      setServerError(e?.message || "Unable to connect. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    const trimmed = resetEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      showToast("Enter a valid email address.", "error");
      return;
    }
    setResetLoading(true);
    try {
      const { error } = await supabaseClient.auth.resetPasswordForEmail(trimmed);
      if (error) {
        showToast(error.message, "error");
      } else {
        showToast("Password reset link sent to your email.", "success");
        setResetOpen(false);
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
      <Pressable
        onPress={() => router.back()}
        hitSlop={10}
        style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Ionicons name="arrow-back" size={20} color={colors.text} />
      </Pressable>

      <View style={styles.header}>
        <Text style={[typography.display, { color: colors.text }]}>Welcome back</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          Sign in to pick up right where you left off.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Input
          label="Email"
          placeholder="you@example.com"
          leftIcon="mail-outline"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          error={fieldErrors.email}
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          leftIcon="lock-closed-outline"
          isPassword
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          error={fieldErrors.password}
        />

        <Pressable
          onPress={() => {
            setResetEmail(email);
            setResetOpen(true);
          }}
          style={styles.forgotLink}
        >
          <Text style={[typography.caption, { color: colors.primary }]}>Forgot password?</Text>
        </Pressable>

        {serverError ? (
          <View style={[styles.errorBanner, { backgroundColor: colors.dangerSoft, borderRadius: radius.md }]}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={[styles.errorText, { color: colors.danger }]}>{serverError}</Text>
          </View>
        ) : null}

        <Button
          title="Sign In"
          size="lg"
          fullWidth
          loading={loading}
          onPress={handleSignIn}
        />
      </Card>

      <View style={styles.bottomRow}>
        <Text style={{ color: colors.textSecondary }}>New to Flexify? </Text>
        <Pressable onPress={() => router.replace("/auth/create-account/")}>
          <Text style={{ color: colors.primary, fontWeight: "700" }}>Create Account</Text>
        </Pressable>
      </View>

      <Modal visible={resetOpen} transparent animationType="fade" onRequestClose={() => setResetOpen(false)}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setResetOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalBox,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.xl },
            ]}
          >
            <Text style={[typography.h2, { color: colors.text }]}>Reset Password</Text>
            <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
              Enter the email linked to your account and we&apos;ll send a reset link.
            </Text>
            <Input
              label="Email"
              placeholder="you@example.com"
              value={resetEmail}
              onChangeText={setResetEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => setResetOpen(false)}
                style={{ flex: 1 }}
              />
              <Button
                title="Send Link"
                loading={resetLoading}
                onPress={handlePasswordReset}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: 12,
    gap: 22,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    gap: 6,
  },
  formCard: {
    gap: 16,
  },
  forgotLink: {
    alignSelf: "flex-end",
    marginTop: -6,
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
    marginTop: 8,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    maxWidth: 380,
    borderWidth: 1,
    padding: 22,
    gap: 14,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
});
