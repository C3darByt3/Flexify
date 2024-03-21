import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function Tab() {
  return (
    <View style={styles.rootContainer}>
      <View style={styles.container}>
        <Text style={{ textAlign: "left", width: "100%", fontSize: 16 }}>Flexify Premium</Text>
        <Text style={{ fontWeight: "200" }}>Unlock advanced tracking , backup features </Text>
        <TouchableOpacity style={styles.button}>
          <Text style={{ textAlign: "center", width: "100%", fontSize: 16 }}>Unlock Premium</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    alignItems: "center",
    paddingHorizontal: 26,
    height: "100%",
  },
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "white",
    width: "90%",
    padding: 10,
    borderRadius: 10,
    gap: 10,

    marginTop: "10%",
  },
  button: {
    backgroundColor: "#F76E6E",
    borderRadius: 12,
    padding: 10,
    width: "75%",
  },
});
