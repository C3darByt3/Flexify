import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
}) => {
  const { colors, radius } = useTheme();
  const isDisabled = disabled || loading;

  const heightMap: Record<ButtonSize, number> = { sm: 38, md: 48, lg: 54 };
  const fontSizeMap: Record<ButtonSize, number> = { sm: 13, md: 15, lg: 16 };
  const padXMap: Record<ButtonSize, number> = { sm: 14, md: 20, lg: 24 };

  const bgColor = (() => {
    switch (variant) {
      case "primary":
        return colors.primary;
      case "secondary":
        return colors.surfaceElevated;
      case "danger":
        return colors.danger;
      case "outline":
      case "ghost":
        return "transparent";
    }
  })();

  const labelColor = (() => {
    switch (variant) {
      case "primary":
      case "danger":
        return colors.primaryText;
      case "secondary":
      case "outline":
        return colors.text;
      case "ghost":
        return colors.primary;
    }
  })();

  const borderColor =
    variant === "outline"
      ? colors.borderStrong
      : variant === "secondary"
      ? colors.border
      : "transparent";

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          height: heightMap[size],
          paddingHorizontal: padXMap[size],
          borderRadius: radius.md,
          backgroundColor: bgColor,
          borderWidth: variant === "outline" || variant === "secondary" ? 1 : 0,
          borderColor,
          opacity: isDisabled ? 0.5 : pressed ? 0.84 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={labelColor} />
      ) : (
        <View style={styles.row}>
          {leftIcon}
          <Text
            style={[
              styles.label,
              { color: labelColor, fontSize: fontSizeMap[size] },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  label: {
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
