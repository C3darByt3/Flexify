import React from "react";
import { StyleProp, Text, TextStyle } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useToastStore } from "@/stores/useToastStore";
import { useTheme } from "@/theme/ThemeProvider";

interface TextLinkProps {
  title: string;
  url: string;
  style?: StyleProp<TextStyle>;
}

/** Text that opens a web page in the in-app browser. */
export const TextLink: React.FC<TextLinkProps> = ({ title, url, style }) => {
  const { colors } = useTheme();
  const showToast = useToastStore((s) => s.showToast);

  const open = async () => {
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      showToast("Couldn't open the page. Please try again.", "error");
    }
  };

  return (
    <Text
      accessibilityRole="link"
      onPress={open}
      style={[{ color: colors.primary, fontWeight: "700" }, style]}
    >
      {title}
    </Text>
  );
};
