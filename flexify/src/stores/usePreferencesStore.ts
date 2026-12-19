import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";
import { ThemeMode, WeightUnit } from "@/types/models";

const isServer = Platform.OS === "web" && typeof window === "undefined";

const safeStorage: StateStorage = {
  getItem: async (name) => {
    if (isServer) return null;
    if (Platform.OS === "web") return window.localStorage.getItem(name);
    return AsyncStorage.getItem(name);
  },
  setItem: async (name, value) => {
    if (isServer) return;
    if (Platform.OS === "web") {
      window.localStorage.setItem(name, value);
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    if (isServer) return;
    if (Platform.OS === "web") {
      window.localStorage.removeItem(name);
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};

interface PreferencesState {
  themeMode: ThemeMode;
  weightUnit: WeightUnit;
  defaultRestSeconds: number;
  setThemeMode: (mode: ThemeMode) => void;
  setWeightUnit: (unit: WeightUnit) => void;
  setDefaultRestSeconds: (seconds: number) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: "dark",
      weightUnit: "lbs",
      defaultRestSeconds: 90,
      setThemeMode: (themeMode) => set({ themeMode }),
      setWeightUnit: (weightUnit) => set({ weightUnit }),
      setDefaultRestSeconds: (defaultRestSeconds) => set({ defaultRestSeconds }),
    }),
    {
      name: "flexify-preferences-v1",
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
