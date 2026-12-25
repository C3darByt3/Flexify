import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { z } from "zod";
import { Button, Card, Input, Screen } from "@/components/ui";
import { PasswordReset, requestResetCode, RESEND_DELAY_MS } from "@/services/passwordReset";
import { useTheme } from "@/theme/ThemeProvider";
import { useToastStore } from "@/stores/useToastStore";

type Step = "email" | "code" | "password";

const emailSchema = z.string().trim().email("Enter a valid email address.");

const passwordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const TITLES: Record<Step, string> = {
  email: "Reset password",
  code: "Enter your code",
  password: "Set a new password",
};

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Please try again.";

export default function ResetPasswordScreen() {
  const { colors, typography, radius } = useTheme();
  const showToast = useToastStore((s) => s.showToast);
  const params = useLocalSearchParams<{ email?: string }>();

  const [reset] = useState(() => new PasswordReset());
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState(typeof params.email === "string" ? params.email : "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  // The last send, so the wait between codes survives switching to the mail app.
  const [lastSent, setLastSent] = useState<{ email: string; at: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!lastSent) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() - lastSent.at >= RESEND_DELAY_MS) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [lastSent]);

  const address = email.trim();
  const waitSeconds =
    lastSent?.email === address.toLowerCase()
      ? Math.max(0, Math.ceil((lastSent.at + RESEND_DELAY_MS - now) / 1000))
      : 0;

  const goTo = (next: Step) => {
    setFieldErrors({});
    setFormError(null);
    setStep(next);
  };

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/auth/sign-in");
  };

  /** Runs one request at a time, so a double tap can't use up a code. */
  const run = async (action: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setFieldErrors({});
    setFormError(null);
    try {
      await action();
    } catch (e) {
      setFormError(errorMessage(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const checkEmail = () => {
    const parsed = emailSchema.safeParse(email);
    if (parsed.success) return true;
    setFormError(null);
    setFieldErrors({ email: parsed.error.issues[0].message });
    return false;
  };

  const sendCode = () => {
    if (!checkEmail()) return;
    void run(async () => {
      await requestResetCode(address);
      const at = Date.now();
      setNow(at);
      setLastSent({ email: address.toLowerCase(), at });
      setCode("");
      setStep("code");
    });
  };

  const submitCode = () => {
    // Supabase codes are 6 to 10 digits, depending on the project's settings.
    if (code.length < 6) {
      setFormError(null);
      setFieldErrors({ code: "Enter the whole code from the email." });
      return;
    }
    void run(async () => {
      const result = await reset.verifyCode(address, code);
      setCode("");
      if (result === "verified") {
        setStep("password");
      } else {
        setFormError("That code is wrong or has expired. Check the newest email, or send a new code.");
      }
    });
  };

  const submitPassword = () => {
    const parsed = passwordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFormError(null);
      setFieldErrors({
        password: flat.password?.[0],
        confirmPassword: flat.confirmPassword?.[0],
      });
      return;
    }
    void run(async () => {
      const result = await reset.savePassword(password);
      if (result.status === "rejected") {
        setFieldErrors({ password: result.message });
        return;
      }
      if (result.status === "expired") {
        setPassword("");
        setConfirmPassword("");
        setStep("email");
        setFormError("Your reset ran out of time. Send a new code to start again.");
        return;
      }

      // If the user left while it was saving, don't pull them into the app.
      const signedIn = mountedRef.current && (await reset.signIn());
      if (signedIn) {
        showToast("Password changed. You're signed in.", "success");
        router.replace("/(app)/user/(home)");
      } else {
        showToast("Password changed. Sign in with your new password.", "success");
        if (mountedRef.current) router.replace("/auth/sign-in");
      }
    });
  };

  const intro: Record<Step, string> = {
    email: "Enter the email you signed up with and we'll send you a code.",
    code: lastSent
      ? `If ${address} has an account, we've sent it a code. It can take a minute to arrive, so check your spam folder too.`
      : `Enter the newest code we sent to ${address}.`,
    password: "Choose a new password for your account.",
  };

  return (
    <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
      <Pressable
        onPress={() => (step === "code" ? goTo("email") : leave())}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={10}
        style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Ionicons name="arrow-back" size={20} color={colors.text} />
      </Pressable>

      <View style={styles.header}>
        <Text style={[typography.display, { color: colors.text }]}>{TITLES[step]}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{intro[step]}</Text>
      </View>

      <Card style={styles.formCard}>
        {step === "email" ? (
          <Input
            key="email"
            label="Email"
            placeholder="you@example.com"
            leftIcon="mail-outline"
            value={email}
            onChangeText={setEmail}
            editable={!busy}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            error={fieldErrors.email}
          />
        ) : null}

        {step === "code" ? (
          <Input
            key="code"
            label="Code"
            placeholder="Code from the email"
            leftIcon="keypad-outline"
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, "").slice(0, 10))}
            editable={!busy}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            error={fieldErrors.code}
          />
        ) : null}

        {step === "password" ? (
          <>
            <Input
              key="password"
              label="New Password"
              placeholder="At least 6 characters"
              leftIcon="lock-closed-outline"
              isPassword
              value={password}
              onChangeText={setPassword}
              editable={!busy}
              autoCapitalize="none"
              textContentType="newPassword"
              autoComplete="new-password"
              error={fieldErrors.password}
            />
            <Input
              key="confirmPassword"
              label="Confirm New Password"
              placeholder="Re-enter password"
              leftIcon="shield-checkmark-outline"
              isPassword
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!busy}
              autoCapitalize="none"
              textContentType="newPassword"
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
            />
          </>
        ) : null}

        {formError ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.errorBanner,
              { backgroundColor: colors.dangerSoft, borderRadius: radius.md },
            ]}
          >
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={[styles.errorText, { color: colors.danger }]}>{formError}</Text>
          </View>
        ) : null}

        {step === "email" ? (
          <>
            <Button
              title={waitSeconds ? `Send a new code in ${waitSeconds}s` : "Send Code"}
              size="lg"
              fullWidth
              loading={busy}
              disabled={waitSeconds > 0}
              onPress={sendCode}
            />
            <Button
              title="I already have a code"
              variant="ghost"
              fullWidth
              disabled={busy}
              onPress={() => {
                if (checkEmail()) goTo("code");
              }}
            />
          </>
        ) : null}

        {step === "code" ? (
          <>
            <Button title="Continue" size="lg" fullWidth loading={busy} onPress={submitCode} />
            <Button
              title={waitSeconds ? `Send a new code in ${waitSeconds}s` : "Send a new code"}
              variant="ghost"
              fullWidth
              disabled={busy || waitSeconds > 0}
              onPress={sendCode}
            />
          </>
        ) : null}

        {step === "password" ? (
          <Button
            title="Save Password"
            size="lg"
            fullWidth
            loading={busy}
            onPress={submitPassword}
          />
        ) : null}
      </Card>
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
});
