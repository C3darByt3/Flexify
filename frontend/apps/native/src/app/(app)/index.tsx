import { StyleSheet, Text, View, Pressable } from "react-native";
import { ImageBackground } from "expo-image";
import { Image } from "expo-image";

//This page will be replaced eventually!

export default function Page() {
  return (
    <ImageBackground
      style={styles.rootContainer}
      source={require("../../../assets/backgroundImage.png")}
    >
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
            <Pressable>
              <Text>Sign In</Text>
            </Pressable>
          </View>
          <View style={styles.buttonContainer}>
            <Pressable>
              <Text>Sign up</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </ImageBackground>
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
