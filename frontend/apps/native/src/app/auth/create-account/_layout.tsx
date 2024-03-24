import { Stack, Slot } from "expo-router";
import { Modal, View, Text, StyleSheet } from "react-native";
export default function Layout() {
  console.log("Create account layout");

  return (
    <View style={styles.rootContainer}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#f4511e",
          },
          headerTintColor: "white",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: "100%",
    backgroundColor: "white",
  },
  headerText: {
    marginTop: 60,
    backgroundColor: "red",
  },
});
