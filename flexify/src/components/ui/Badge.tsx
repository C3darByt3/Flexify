import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type BadgeTone = "primary" | "success" | "warning" | "danger" | "info" | "neutral";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  tone = "neutral",
  selected = false,
  onPress,
  style,
}) => {
  const { colors, radius } = useTheme();

  const palette = (() => {
    if (selected) {
      return { bg: colors.primary, fg: colors.primaryText, border: colors.primary };
    }
    switch (tone) {
      case "primary":
        return { bg: colors.primarySoft, fg: colors.primary, border: "transparent" };
      case "success":
        return { bg: colors.successSoft, fg: colors.success, border: "transparent" };
      case "warning":
        return { bg: colors.warningSoft, fg: colors.warning, border: "transparent" };
      case "danger":
        return { bg: colors.dangerSoft, fg: colors.danger, border: "transparent" };
      case "info":
        return { bg: colors.infoSoft, fg: colors.info, border: "transparent" };
      default:
        return { bg: colors.surfaceMuted, fg: colors.textSecondary, border: colors.border };
    }
  })();

  const containerStyle = [
    styles.base,
    {
      backgroundColor: palette.bg,
      borderColor: palette.border,
      borderRadius: radius.full,
    },
    style,
  ];

  const content = (
    <Text style={[styles.text, { color: palette.fg }]} numberOfLines={1}>
      {label}
    </Text>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [containerStyle, pressed && { opacity: 0.8 }]}
      >
        {content}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{content}</View>;
};

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
});
