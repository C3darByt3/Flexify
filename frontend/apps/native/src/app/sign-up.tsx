import { ImageBackground } from "expo-image";
import { router, Link } from "expo-router";
import { useState } from "react";
import { AppState, Alert, Text, StyleSheet } from "react-native";

import supabaseClient from "../supabase/supabase";
import { useAccountStore } from "../utils/AccountStore";

//Supabase will refresh the session automatically if the app is in the 'foreground'.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabaseClient.auth.startAutoRefresh();
  } else {
    supabaseClient.auth.stopAutoRefresh();
  }
});

//page WIP
//Page to sign up
export default function SignUp() {
  const [loading, setLoading] = useState(false);
  //using account store global state
  const email = useAccountStore((state) => state.email);
  const updateEmail = useAccountStore((state) => state.updateEmail);

  const password = useAccountStore((state) => state.password);
  const updatePassword = useAccountStore((state) => state.updatePassword);

  //asynchrounous function to sign in with email
  const signUpWithEmail = async () => {
    setLoading(true);
    const {
      data: { session },
      error,
    } = await supabaseClient.auth.signUp({
      email,
      password,
    });

    //if error, display error message
    if (error) Alert.alert(error.message);

    //if no session, display message to check email for verification link
    if (!session) Alert.alert("Check email for verification link, jit");
    setLoading(false);
  };

  return (
    <ImageBackground
      style={styles.container}
      source={require("../../assets/backgroundImage.png")}
    >
      <Text>Sign Up</Text>
      <Text>
        Already signed up? <Link href={"sign-in"}>Sign In</Link>
      </Text>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 50,
  },
});
