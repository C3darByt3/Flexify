import { Stack, Slot, router } from "expo-router";
import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";
export default function Page() {
  console.log("Create account page");
  const handleSignUp = () => {
    console.log("Sign up");
    router.push("/auth/create-account/sign-up");
  };
  return (
    <View style={styles.rootContainer}>
      <Stack.Screen
        options={{
          title: "Create Account",
          headerTitle: "Create Account",
        }}
      />
      <TouchableOpacity style={{ paddingTop: 18, alignSelf: "flex-end" }}>
        <Text style={{ color: "#F76E6E" }}>Skip</Text>
      </TouchableOpacity>
      <View style={styles.headerTextContainer}>
        <Text style={styles.headerText}>Welcome to </Text>
        <Text style={styles.headerTextSpecial}>Flexify</Text>
      </View>
      <Text style={{ alignSelf: "center", flex: 1, paddingTop: 25 }}>
        Your data will be kept in our robust servers.
      </Text>
      <View
        style={{ flex: 1, alignItems: "center", justifyContent: "space-evenly", paddingBottom: 20 }}
      >
        <TouchableOpacity
          style={styles.buttonWrapper}
          onPress={handleSignUp}
        >
          <Text style={styles.buttonText}>Sign up with email</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.appleButtonWrapper}>
          <Text style={styles.providerButtonText}>Continue With Apple</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.googleButtonWrapper}>
          <Text style={styles.providerButtonText}>Continue With Google</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    display: "flex",
    flexDirection: "column",
    paddingHorizontal: 28,
    height: "100%",
    width: "100%",
    backgroundColor: "white",
  },
  headerTextContainer: {
    paddingVertical: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    flex: 0,
  },
  headerText: {
    fontSize: 40,
    fontWeight: "800",
  },
  headerTextSpecial: {
    fontSize: 40,
    fontWeight: "700",
    color: "#FF5A5F",
  },
  buttonWrapper: {
    display: "flex",
    width: 235,
    height: 55,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#F76E6E",

    flex: 0,
  },
  buttonText: {
    color: "#000",
    textAlign: "center",
  },
  appleButtonWrapper: {
    display: "flex",
    width: 235,
    height: 55,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "black",

    flex: 0,
  },
  googleButtonWrapper: {
    display: "flex",
    width: 235,
    height: 55,
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#39ACFF",

    flex: 0,
  },
  providerButtonText: {
    color: "white",
    textAlign: "center",
  },
});
