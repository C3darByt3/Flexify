import { ImageBackground, Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View, Pressable } from "react-native";

//This page will be replaced eventually!

export default function Page() {
  const handleSignIn = () => {
    console.log("Sign in");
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
            <Pressable onPress={handleSignIn}>
              <Text>Sign In</Text>
            </Pressable>
          </View>
          <View style={styles.buttonContainer}>
            <Pressable onPress={handleSignUp}>
              <Text>Sign up</Text>
            </Pressable>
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
    paddingHorizontal: 25,
    paddingVertical: 10,
    backgroundColor: "white",
    margin: 30,
    borderRadius: 12,
    text: "black",
  },
});
