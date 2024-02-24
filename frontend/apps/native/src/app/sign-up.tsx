import { ImageBackground } from "expo-image";
import { router, Link } from "expo-router";
import { useState } from "react";
import { AppState, Alert, Text, StyleSheet, View, Pressable, TextInput } from "react-native";

import BackArrowSvg from "../components/BackArrowSvg";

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

//moving component to components folder after implementing

const AccountInput = ({
  inputType,
  input,
  updateInput,
  passwordInput,
  updatePasswordInput,
}: {
  inputType: string;
  input: string;
  updateInput: any;
  passwordInput?: string;
  updatePasswordInput?: any;
}) => {
  const handleInputChange = (text: string) => {
    updateInput(text);
  };

  return (
    <>
      <View style={styles.inputWrapper}>
        <Text style={{ marginLeft: 12, color: "white" }}>{input}</Text>
        <TextInput
          style={styles.inputText}
          value={inputType}
          onChangeText={handleInputChange}
          placeholder={
            input === "name" ? "John Doe" : input === "email" ? "johndoe@mail.com" : "password"
          }
          autoCapitalize="none"
        />
      </View>
      {input === "password" && (
        <>
          <View style={styles.inputWrapper}>
            <Text style={{ marginLeft: 12, color: "white" }}>Confirm Password</Text>
            <TextInput
              style={styles.inputText}
              value={passwordInput}
              onChangeText={(text) => updatePasswordInput(text)}
              placeholder="confirm password"
              autoCapitalize="none"
              secureTextEntry={true}
              passwordRules="required: lower; required: upper; required: digit; required: [-]; minlength: 8;"
            />
          </View>
        </>
      )}
    </>
  );
};

//page WIP
//Page to sign up
export default function SignUp() {
  const [loading, setLoading] = useState(false);
  //using account store global state

  const name = useAccountStore((state) => state.name);
  const updateName = useAccountStore((state) => state.updateName);

  const email = useAccountStore((state) => state.email);
  const updateEmail = useAccountStore((state) => state.updateEmail);

  const password = useAccountStore((state) => state.password);
  const updatePassword = useAccountStore((state) => state.updatePassword);

  const [currPassword, setCurrPassword] = useState("");

  //asynchrounous function to sign in with email
  const signUpWithEmail = async () => {
    setLoading(true);
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
    });

    //if error, display error message
    if (error) Alert.alert(error.message);

    //if no session, display message to check email for verification link
    if (!data) Alert.alert("Check email for verification link, jit");

    console.log("sign up page> ", data);
    setLoading(false);
  };

  const onBackBtnPress = () => {
    router.push("/");
  };

  return (
    <ImageBackground
      style={styles.container}
      source={require("../../assets/backgroundImage.png")}
    >
      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.backButton}
          onPress={onBackBtnPress}
        >
          <BackArrowSvg />
        </Pressable>
      </View>
      <View style={styles.header}>
        <Text
          numberOfLines={2}
          style={styles.headerText}
        >
          Create Account
        </Text>
      </View>
      <AccountInput
        input="name"
        updateInput={updateName}
        inputType={name}
      />
      <AccountInput
        input="email"
        updateInput={updateEmail}
        inputType={email}
      />
      <AccountInput
        input="password"
        updateInput={updatePassword}
        inputType={password}
        passwordInput={currPassword}
        updatePasswordInput={setCurrPassword}
      />
      <Text style={{ color: "white" }}>
        Already signed up?{" "}
        <Link
          style={{ color: "yellow" }}
          href={"sign-in"}
        >
          Sign In
        </Link>
      </Text>
      {/*"adding terms and conditions later"*/}
      <Pressable
        style={styles.signUpBtn}
        onPress={signUpWithEmail}
      >
        <Text style={{ fontSize: 14 }}>Create Account</Text>
      </Pressable>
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
  header: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  headerText: {
    color: "white",
    fontSize: 38,
    fontWeight: "800",
    textAlign: "center",
    flexWrap: "wrap",
  },
  inputWrapper: {
    minWidth: "80%",
    marginVertical: 10,
  },
  inputText: {
    color: "black",
    fontSize: 20,
    height: 40,
    margin: 12,
    padding: 10,
    backgroundColor: "white",
    borderRadius: 6,
  },
  signUpBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: "white",
    borderRadius: 6,
    marginTop: 20,
  },
});
