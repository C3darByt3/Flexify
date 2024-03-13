import { Link, router } from "expo-router";
import { AppState, StyleSheet, Text, TextInput, TouchableOpacity, View, Image } from "react-native";

import BackButton from "../../components/BackBtn";
import supabaseClient from "../../supabase/supabase";
import { useAccountStore } from "../../utils/AccountStore";
import { useState } from "react";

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

  const [error, setError] = useState(false);

  const handleEmailChange = (input: string) => {
    updateEmail(input);
  };

  const handlePasswordChange = (input: string) => {
    updatePassword(input);
  };

  const handleSubmit = async () => {
    //auth logic
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    console.log(data);
    console.log(data.user);

    //checking if the user is authenticated
    if (data.session === null) {
      console.log("Invalid email or password");
      setError(true);
    } else if (data.session !== null) {
      console.log("User is authenticated");
      setError(false);
      router.push("/");
    }
  };

  return (
    <>
      {/*TODO: refactor the CSS of this button later*/}
      <BackButton />
      <Text style={styles.title}>Sign In</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={(text) => handleEmailChange(text)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <View style={styles.passwordInputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={(text) => handlePasswordChange(text)}
          secureTextEntry
        />
        {error && <Text>Email or password is incorrect.</Text>}
      </View>
      <Text style={{ color: "white", marginBottom: "15%" }}>
        Don't have an account?{" "}
        <Link
          style={{ color: "yellow" }}
          href="/auth/sign-up"
        >
          Sign Up
        </Link>
      </Text>
      <TouchableOpacity
        style={styles.buttonContainer}
        onPress={handleSubmit}
      >
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.buttonProviderContainer}
        onPress={() => console.log("Sign In with Google")}
      >
        <Text style={styles.buttonText}>Sign In with Google</Text>
        <Image source={require("../../../assets/devicon_google.png")} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.buttonProviderContainer}
        onPress={() => console.log("Sign In with Apple")}
      >
        <Text style={styles.buttonText}>Sign In with Apple</Text>
        <Image source={require("../../../assets/bi_apple2.png")} />
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 40,
    alignContent: "flex-start",
    fontStyle: "normal",
    marginTop: 20,
    marginBottom: 35,
    color: "white",
    fontWeight: "800",
  },
  input: {
    width: "80%",
    height: 40,
    borderColor: "black",
    borderWidth: 1,
    marginVertical: 20,
    padding: 10,
    backgroundColor: "white",
    textDecorationColor: "white",
    color: "black",
    borderRadius: 6,
    alignSelf: "center",
  },
  buttonProviderContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 7,
    marginVertical: 25,
    width: "60%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buttonContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 7,
    marginVertical: 25,
    width: "60%",
    alignItems: "center",
  },
  buttonText: {
    color: "black",
    textAlign: "center",
  },
  passwordInputWrapper: {
    flexDirection: "column",
    width: "100%",
    alignItems: "center",
  },
});

export default SignInPage;
