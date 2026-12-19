import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, Screen } from "@/components/ui";
import { useTheme } from "@/theme/ThemeProvider";

const HIGHLIGHTS: Array<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  desc: string;
}> = [
  {
    icon: "sparkles-outline",
    title: "Smart Split Builder",
    desc: "Auto-generate PPL, Upper/Lower, or Full Body plans tailored to your gear.",
  },
  {
    icon: "timer-outline",
    title: "Live Workout Tracker",
    desc: "Log sets, reps, weights, and rest timers in real time without losing progress.",
  },
  {
    icon: "trending-up-outline",
    title: "Progress & PR Analytics",
    desc: "Visualize weekly volume, streaks, muscle balance, and estimated 1RM.",
  },
];

export default function WelcomeScreen() {
  const { colors, typography, radius } = useTheme();

  return (
    <Screen scroll edges={["top", "bottom"]} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={[styles.logoBadge, { backgroundColor: colors.primarySoft, borderRadius: radius.lg }]}>
          <Ionicons name="barbell" size={32} color={colors.primary} />
        </View>
        <Text style={[typography.display, { color: colors.text }]}>
          Train smarter with{"\n"}
          <Text style={{ color: colors.primary }}>Flexify</Text>
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 10 }]}>
          Your complete gym companion for structured splits, exercise form guides, live set
          tracking, and measurable strength progress.
        </Text>
      </View>

      <View style={styles.highlights}>
        {HIGHLIGHTS.map((item) => (
          <Card key={item.title} style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={item.icon} size={22} color={colors.primary} />
            </View>
            <View style={styles.featureText}>
              <Text style={[typography.h3, { color: colors.text }]}>{item.title}</Text>
              <Text style={[typography.bodySmall, { color: colors.textSecondary }]}>
                {item.desc}
              </Text>
            </View>
          </Card>
        ))}
      </View>

      <View style={styles.footer}>
        <Button
          title="Get Started"
          size="lg"
          fullWidth
          onPress={() => router.push("/auth/create-account/")}
          rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
        />
        <Button
          title="I already have an account"
          variant="outline"
          size="lg"
          fullWidth
          onPress={() => router.push("/auth/sign-in")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingTop: 28,
    paddingBottom: 24,
    gap: 28,
  },
  hero: {
    gap: 12,
  },
  logoBadge: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  highlights: {
    gap: 12,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  footer: {
    gap: 12,
    marginTop: 8,
  },
});
