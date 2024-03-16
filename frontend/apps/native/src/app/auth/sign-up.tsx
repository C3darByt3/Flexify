import { Link, router } from "expo-router";
import { useState } from "react";
import { Alert, AppState, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import BackArrowSvg from "../../components/BackArrowSvg";
import BackButton from "../../components/BackBtn";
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
              secureTextEntry
              passwordRules="required: lower; required: upper; required: digit; required: [-]; minlength: 8;"
            />
          </View>
        </>
      )}
    </>
  );
};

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

  //function to check if password is valid
  const isPasswordValid = () => {
    if (password === currPassword) {
      return true;
    }
    return false;
  };

  //asynchrounous function to sign in with email
  const signUpWithEmail = async () => {
    setLoading(true);

    if (!isPasswordValid()) {
      Alert.alert("Passwords must match");
      setLoading(false);
    }
    if (password.length === 0 || currPassword.length === 0) {
      Alert.alert("Password cannot be empty");
      setLoading(false);
    } else {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
      });

      //if error, display error message
      if (error) Alert.alert(error.message);

      //if no session, display message to check email for verification link
      //if (!data) Alert.alert("Check email for verification link, jit");

      console.log("sign up page> ", data);
      setLoading(false);

      //if login is valid, redirecting to home page
      Alert.alert("Make sure to check your email for a verification link");
      if (data.user) {
        router.push("/");
      }
    }
  };

  return (
    <>
      <BackButton />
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
          href="/auth/sign-in"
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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 50,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 30,
  },
  headerText: {
    color: "white",
    fontSize: 40,
    fontWeight: "800",
    textAlign: "center",
    flexWrap: "wrap",
  },
  inputWrapper: {
    width: "80%",
    marginVertical: 10,
  },
  inputText: {
    color: "black",
    height: 40,
    margin: 12,
    padding: 10,
    backgroundColor: "white",
    borderRadius: 6,
    borderColor: "black",
    borderWidth: 1,
  },
  signUpBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: "white",
    borderRadius: 6,
    marginTop: 20,
  },
});
