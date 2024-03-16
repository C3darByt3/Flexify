import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

//Authentication root page
export default function Page() {
  const handleSignIn = () => {
    router.push("/auth/sign-in");
  };

  const handleSignUp = () => {
    router.push("/auth/sign-up");
  };

  return (
    <>
      <Image
        style={styles.image}
        source={require("../../../assets/flexify-logo.png")}
        contentFit="cover"
      />
      <View style={styles.container}>
        <Text style={{ color: "white", fontSize: 48, fontWeight: "800" }}>Flexify</Text>
        <Text style={{ color: "white", textAlign: "center" }}>
          Unlock your full potential with Flexify - the ultimate platform for personal growth and
          development.
        </Text>
        <View style={styles.buttonWrapper}>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={handleSignIn}>
              <Text style={styles.buttonText}>Sign In</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.buttonContainer}>
            <TouchableOpacity onPress={handleSignUp}>
              <Text style={styles.buttonText}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 50,
  },
  container: {
    flex: 1,
    alignItems: "center",
    gap: 20,
  },
  main: {
    flex: 1,
    alignItems: "center",
  },
  image: {
    width: 200,
    height: 200,
  },
  buttonWrapper: {
    marginTop: 50,
  },
  buttonContainer: {
    paddingHorizontal: 38,
    paddingVertical: 16,
    backgroundColor: "white",
    margin: 30,
    borderRadius: 12,
    text: "black",
  },
  buttonText: {
    fontSize: 16,
  },
});
