import { useLocalSearchParams, Slot, Stack } from "expo-router";
import { Text, View, StyleSheet } from "react-native";

export default function HomePageLayout() {
  const { userId } = useLocalSearchParams();
  console.log("userId is: ", userId);
  return (
    <Stack>
      <Stack.Screen
        name="(home)"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 60,
    height: "100%",
  },
});
