import { ImageBackground, StyleSheet } from "react-native";
import { Slot } from "expo-router";

export default function Layout() {
  return (
    <ImageBackground
      style={styles.container}
      source={require("../../../assets/backgroundImage.png")}
    >
      <Slot />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 60,
  },
});
