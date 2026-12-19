import { Platform, TextStyle } from "react-native";

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  primaryText: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;
  tabBar: string;
  overlay: string;
}

export const darkColors: ThemeColors = {
  background: "#0B0E14",
  surface: "#151A23",
  surfaceElevated: "#1C2331",
  surfaceMuted: "#10141C",
  border: "#232B3A",
  borderStrong: "#334155",
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  primary: "#FF5A5F",
  primaryPressed: "#E1494E",
  primarySoft: "rgba(255, 90, 95, 0.16)",
  primaryText: "#FFFFFF",
  success: "#10B981",
  successSoft: "rgba(16, 185, 129, 0.16)",
  warning: "#F59E0B",
  warningSoft: "rgba(245, 158, 11, 0.16)",
  danger: "#EF4444",
  dangerSoft: "rgba(239, 68, 68, 0.16)",
  info: "#38BDF8",
  infoSoft: "rgba(56, 189, 248, 0.16)",
  tabBar: "#111620",
  overlay: "rgba(0, 0, 0, 0.7)",
};

export const lightColors: ThemeColors = {
  background: "#F5F7FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  surfaceMuted: "#EEF2F6",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  primary: "#FF5A5F",
  primaryPressed: "#E1494E",
  primarySoft: "rgba(255, 90, 95, 0.12)",
  primaryText: "#FFFFFF",
  success: "#059669",
  successSoft: "rgba(5, 150, 105, 0.12)",
  warning: "#D97706",
  warningSoft: "rgba(217, 119, 6, 0.12)",
  danger: "#DC2626",
  dangerSoft: "rgba(220, 38, 38, 0.12)",
  info: "#0284C7",
  infoSoft: "rgba(2, 132, 199, 0.12)",
  tabBar: "#FFFFFF",
  overlay: "rgba(15, 23, 42, 0.55)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 9999,
} as const;

const monoFont = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export const typography: Record<string, TextStyle> = {
  display: { fontSize: 34, fontWeight: "800", letterSpacing: -0.6, lineHeight: 40 },
  h1: { fontSize: 26, fontWeight: "800", letterSpacing: -0.4, lineHeight: 32 },
  h2: { fontSize: 20, fontWeight: "700", letterSpacing: -0.2, lineHeight: 26 },
  h3: { fontSize: 17, fontWeight: "700", lineHeight: 22 },
  body: { fontSize: 15, fontWeight: "400", lineHeight: 22 },
  bodyMedium: { fontSize: 15, fontWeight: "600", lineHeight: 22 },
  bodySmall: { fontSize: 13, fontWeight: "400", lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: "600", lineHeight: 16 },
  mono: { fontSize: 15, fontWeight: "700", fontFamily: monoFont, fontVariant: ["tabular-nums"] },
};
