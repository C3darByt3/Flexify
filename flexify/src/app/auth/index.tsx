import { router, Link } from "expo-router";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import React from "react";

//Authentication root page
export default function Page() {
  const handleSignUp = () => {
    router.push("/auth/create-account/");
  };

  return (
    <View style={styles.rootContainer}>
      <View style={styles.headerTextContainer}>
        <Text style={styles.headerText}>Welcome to</Text>
        <Text style={styles.headerTextSpecial}>Flexify</Text>
      </View>
      <View style={{ height: "68%" }}>
        <Text style={styles.subText}>
          Unlock your full potential with Flexify - the ultimate platform for
          personal growth and development.
        </Text>
      </View>
      <TouchableOpacity style={styles.buttonWrapper} onPress={handleSignUp}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
      <View style={{ flexDirection: "row", marginTop: 6 }}>
        <Text>Already have an account? </Text>
        <Text style={{ color: "#0C9300" }}>
          <Link href={"/auth/sign-in"}>Sign In</Link>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    alignItems: "center",
    paddingTop: 75,
    paddingHorizontal: 28,
    height: "100%",
  },
  container: {
    flex: 1,
    alignItems: "center",
    gap: 20,
  },
  headerTextContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    alignSelf: "flex-start",

    flex: 0,
  },
  headerText: {
    fontSize: 46,
    fontWeight: "700",
  },
  headerTextSpecial: {
    fontSize: 46,
    fontWeight: "700",
    color: "#FF5A5F",
  },
  subText: {
    marginVertical: 46,
    textAlign: "center",
    color: "#000000",

    flex: 0,
  },
  buttonWrapper: {
    display: "flex",
    width: 235,
    height: 65,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#F76E6E",

    flex: 0,
  },
  buttonText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
});
