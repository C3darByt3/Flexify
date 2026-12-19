import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useToastStore, ToastType } from "@/stores/useToastStore";
import { useTheme } from "@/theme/ThemeProvider";

export const ToastContainer: React.FC = () => {
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);
  const { colors, radius } = useTheme();
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  const iconFor = (type: ToastType): { name: keyof typeof Ionicons.glyphMap; color: string } => {
    switch (type) {
      case "success":
        return { name: "checkmark-circle", color: colors.success };
      case "error":
        return { name: "alert-circle", color: colors.danger };
      case "warning":
        return { name: "warning", color: colors.warning };
      default:
        return { name: "information-circle", color: colors.info };
    }
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: Math.max(insets.top + 8, 16) }]}
    >
      {toasts.map((toast) => {
        const icon = iconFor(toast.type);
        return (
          <Pressable
            key={toast.id}
            onPress={() => dismissToast(toast.id)}
            style={[
              styles.toast,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.borderStrong,
                borderRadius: radius.md,
              },
            ]}
          >
            <Ionicons name={icon.name} size={20} color={icon.color} />
            <Text style={[styles.text, { color: colors.text }]}>{toast.message}</Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    elevation: 6,
  },
  text: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
});
