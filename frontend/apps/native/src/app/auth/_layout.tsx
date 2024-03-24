import { ImageBackground, StyleSheet, View } from "react-native";
import { Slot } from "expo-router";

export default function Layout() {
  return (
    <View style={styles.container}>
      <Slot />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
});
