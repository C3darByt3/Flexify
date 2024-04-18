import { Link, router, Stack } from "expo-router";
import { useState } from "react";
import {
  Alert,
  AppState,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import LoadingIndicator from "@/components/LoadingIndicator";

import supabaseClient from "@/supabase/supabase";
import { useAccountStore } from "@/utils/AccountStore";
import { TouchableOpacity } from "react-native-gesture-handler";
import React from "react";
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
    <View style={{ alignItems: "center" }}>
      <View style={styles.inputWrapper}>
        <Text style={{ marginLeft: 12, color: "black" }}>{input}</Text>
        <TextInput
          style={styles.inputText}
          value={inputType}
          onChangeText={handleInputChange}
          placeholder={
            input === "name"
              ? "John Doe"
              : input === "email"
              ? "johndoe@mail.com"
              : "password"
          }
          autoCapitalize="none"
        />
      </View>
      {input === "password" && (
        <>
          <View style={styles.inputWrapper}>
            <Text style={{ marginLeft: 12, color: "black" }}>
              Confirm Password
            </Text>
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
    </View>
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


  const validateInput = (): boolean => {
    
    if (name.length < 3 || name.length > 50) {
      return false;
    }

    if (email.length < 3 || email.length > 50) {
      return false;
    }

    if (password.length < 3 || password.length > 50) {
      return false;
    }

    if (currPassword.length < 3 || currPassword.length > 50) {
      return false;
    }

    if (!email.includes("@") || !email.includes(".")) {
      return false;
    }

    if (email.includes("SELECT")|| email.includes("DROP")|| email.includes("DELETE")|| email.includes("UPDATE")|| email.includes("INSERT")||
    email.includes("CREATE")|| email.includes("ALTER")|| email.includes("TRUNCATE")|| email.includes("TABLE")|| email.includes("DATABASE") ||
    email.includes("WHERE") || email.includes("FROM") || email.includes("JOIN") || email.includes("INNER JOIN") || email.includes("OUTER JOIN") ||
    email.includes("VIEW") || email.includes("HAVING") || email.includes("GROUP BY") || email.includes("ORDER BY") || email.includes("LIMIT") ||
    email.includes("OFFSET") || email.includes("UNION") || email.includes("LIKE") || email.includes("IN") || email.includes("NOT IN"))
    {
      return false;
    }

    if (name.includes("SELECT")|| name.includes("DROP")|| name.includes("DELETE")|| name.includes("UPDATE")|| name.includes("INSERT")||
    name.includes("CREATE")|| name.includes("ALTER")|| name.includes("TRUNCATE")|| name.includes("TABLE")|| name.includes("DATABASE") ||
    name.includes("WHERE") || name.includes("FROM") || name.includes("JOIN") || name.includes("INNER JOIN") || name.includes("OUTER JOIN") ||
    name.includes("VIEW") || name.includes("HAVING") || name.includes("GROUP BY") || name.includes("ORDER BY") || name.includes("LIMIT") ||
    name.includes("OFFSET") || name.includes("UNION") || name.includes("LIKE") || name.includes("IN") || name.includes("NOT IN"))
    {
      return false;
    }


    if (password.includes("SELECT")|| password.includes("DROP")|| password.includes("DELETE")|| password.includes("UPDATE")|| password.includes("INSERT")||
     password.includes("CREATE")|| password.includes("ALTER")|| password.includes("TRUNCATE")|| password.includes("TABLE")|| password.includes("DATABASE") ||
     password.includes("WHERE") || password.includes("FROM") || password.includes("JOIN") || password.includes("INNER JOIN") || password.includes("OUTER JOIN") ||
    password.includes("VIEW") || password.includes("HAVING") || password.includes("GROUP BY") || password.includes("ORDER BY") || password.includes("LIMIT") ||
    password.includes("OFFSET") || password.includes("UNION") || password.includes("LIKE") || password.includes("IN") || password.includes("NOT IN"))
    {
      return false;
    }
  

    else{
    
      console.log("input validation passed");
      return true;
    }    
  };

  
  //asynchrounous function to sign in with email
  const signUpWithEmail = async () => {
    setLoading(true);
    console.log("sign up page: loading");
    if (!isPasswordValid()) {
      Alert.alert("Passwords must match");
      setLoading(false);
    }
    if (password.length === 0 || currPassword.length === 0) {
      Alert.alert("Password cannot be empty");
      setLoading(false);
      console.log("sign up page: not loading");
    } 
    else {
      const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      //if error, display error message
      if (error) Alert.alert(error.message);

      //if no session, display message to check email for verification link
      //if (!data) Alert.alert("Check email for verification link, jit");

      console.log("sign up page> ", data);
      setLoading(false);
      console.log("sign up page: not loading");
      //if login is valid, redirecting to home page
      //Alert.alert("Make sure to check your email for a verification link");
      if (data.user) {
        router.push("/");
      }
    }
  };

  //function to proceed to next page
  const proceedToNextPage = () => {
    if (!isPasswordValid()) {
      Alert.alert("Passwords must match");
      setLoading(false);
    }
    if (password.length === 0 || currPassword.length === 0) {
      Alert.alert("Password cannot be empty");
      setLoading(false);
      console.log("sign up page: not loading");
    }
    if (validateInput() != true) 
    {
      Alert.alert("Your input is invalid. Please try again.");
      setLoading(false);
      console.log("input validation failed. not loading.");
    }
    else {
      router.push("/auth/create-account/account-setup");
    }
  };

  if (loading) return <LoadingIndicator />;

  return (
    <View style={styles.rootContainer}>
      <Stack.Screen
        options={{
          title: "Sign up",
          headerTitle: "Email Sign Up",
          headerStyle: { backgroundColor: "#F76E6E" },
          headerTitleStyle: { color: "black" },
        }}
      />
      <View style={styles.header}>
        <Text numberOfLines={2} style={styles.headerText}>
          Sign Up
        </Text>
      </View>
      <AccountInput input="name" updateInput={updateName} inputType={name} />
      <AccountInput input="email" updateInput={updateEmail} inputType={email} />
      <AccountInput
        input="password"
        updateInput={updatePassword}
        inputType={password}
        passwordInput={currPassword}
        updatePasswordInput={setCurrPassword}
      />
      <Text style={{ color: "black", alignSelf: "center" }}>
        Already signed up?{" "}
        <Link style={{ color: "#F76E6E" }} href="/auth/sign-in">
          Sign In
        </Link>
      </Text>
      {/*"adding terms and conditions later"*/}
      <TouchableOpacity style={styles.signUpBtn} onPress={proceedToNextPage}>
        <Text style={{ fontSize: 14 }}>Next</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    display: "flex",
    flexDirection: "column",
    paddingHorizontal: 28,
    paddingVertical: 20,
    height: "100%",
    width: "100%",
    backgroundColor: 'lightgrey',
  },
  header: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    color: "#F76E6E",
    marginTop: 20,
    marginBottom: 30,
  },
  headerText: {
    color: "#F76E6E",
    fontSize: 40,
    fontWeight: "800",
    textAlign: "center",
    flexWrap: "wrap",
  },
  inputWrapper: {
    width: "80%",
    marginVertical: 3,
    color: "black",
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
    display: "flex",
    width: 235,
    height: 55,
    marginTop: "15%",
    padding: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
    backgroundColor: "#F76E6E",
    alignSelf: "center",
    flex: 0,
  },
});
