import { router, Link } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  AppState,
} from "react-native";

import BackArrowSvg from "../../components/BackArrowSvg";
import supabaseClient from "../../supabase/supabase";
import { useAccountStore } from "../../utils/AccountStore";

//Supabase will refresh the session automatically if the app is in the 'foreground'.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabaseClient.auth.startAutoRefresh();
  } else {
    supabaseClient.auth.stopAutoRefresh();
  }
});

const SignInPage: React.FC = () => {
  //Using AccountStore to manage state
  const email = useAccountStore((state) => state.email);
  const updateEmail = useAccountStore((state) => state.updateEmail);

  const password = useAccountStore((state) => state.password);
  const updatePassword = useAccountStore((state) => state.updatePassword);

  const handleEmailChange = (input: string) => {
    updateEmail(input);
  };

  const handlePasswordChange = (input: string) => {
    updatePassword(input);
  };

  const handleSubmit = async () => {
    //auth logic
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: password,
    });
    console.log(data);

    //redirect to home page
    if (data) {
      router.push("/");
    }
  };

  const onBackBtnPress = () => {
    router.back();
  };

  return (
    <>
      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.backButton}
          onPress={onBackBtnPress}
        >
          <BackArrowSvg />
        </Pressable>
      </View>
      <Text style={styles.title}>Sign In</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={(text) => handleEmailChange(text)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={(text) => handlePasswordChange(text)}
        secureTextEntry
      />
      <Text style={{ color: "white" }}>
        Already signed up?{" "}
        <Link
          style={{ color: "yellow" }}
          href={"/auth/sign-up"}
        >
          Sign In
        </Link>
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmit}
      >
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => console.log("Sign In with Google")}
      >
        <Text style={styles.buttonText}>Sign In with Google</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => console.log("Sign In with Apple")}
      >
        <Text style={styles.buttonText}>Sign In with Apple</Text>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 40,
    alignContent: "flex-start",
    fontStyle: "normal",
    marginBottom: 20,
    color: "white",
    fontWeight: "800",
  },
  input: {
    width: "80%",
    height: 40,
    borderColor: "white",
    borderWidth: 3.5,
    marginBottom: 30,
    padding: 8,
    backgroundColor: "transparent",
    textDecorationColor: "white",
    color: "white",
    borderRadius: 12.5,
  },
  button: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12.5,
    marginTop: 10,
    marginBottom: 30,
    width: "65%",
  },
  buttonText: {
    color: "black",

    fontFamily: "Poppins",
    fontSize: 16,
    textAlign: "center",
  },
  backButton: {
    backgroundColor: "white",
    width: 45,
    height: 45,
    borderRadius: 15,
    padding: 3,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});

export default SignInPage;
