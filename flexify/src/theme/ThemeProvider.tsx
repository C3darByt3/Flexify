import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { darkColors, lightColors, radius, spacing, ThemeColors, typography } from "./tokens";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { ThemeMode } from "@/types/models";

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const mode = usePreferencesStore((s) => s.themeMode);
  const setMode = usePreferencesStore((s) => s.setThemeMode);

  const isDark = mode === "dark" || (mode === "system" && systemScheme !== "light");

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: isDark ? darkColors : lightColors,
      isDark,
      mode,
      setMode,
      spacing,
      radius,
      typography,
    }),
    [isDark, mode, setMode]
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
