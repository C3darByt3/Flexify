import { Link, router } from "expo-router";
import {
  AppState,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import React from "react";
import BackButton from "@/components/BackBtn";
import supabaseClient from "@/supabase/supabase";
import { useAccountStore } from "@/utils/AccountStore";
import { useAuthStore } from "@/utils/authStore";
import { useState } from "react";
import LoadingIndicator from "@/components/LoadingIndicator";

//Supabase will refresh the session automatically if the app is in the 'foreground'.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabaseClient.auth.startAutoRefresh();
  } else {
    supabaseClient.auth.stopAutoRefresh();
  }
});

//Sign in page
const SignInPage: React.FC = () => {
  //Using AccountStore to manage state from global store.
  const email = useAccountStore((state) => state.email);
  const updateEmail = useAccountStore((state) => state.updateEmail);
  const password = useAccountStore((state) => state.password);
  const updatePassword = useAccountStore((state) => state.updatePassword);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const setIsSignedIn = useAuthStore((state) => state.updateIsSignedIn);
  const handleEmailChange = (input: string) => {
    updateEmail(input);
  };

  //updating the password state
  const handlePasswordChange = (input: string) => {
    updatePassword(input);
  };

  
  const validateInput = (): boolean => {
    
    if (email.length < 3 || email.length > 50) {
      return false;
    }

    if (password.length < 3 || password.length > 50) {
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


  //submitting the form
  const handleSubmit = async () => {
    //auth logic
    setLoading(true);
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    console.log(data);
    //console.log(data.user);

    //checking if the user is authenticated
    if (data.session === null) {
      console.log("Invalid email or password");
      setError(true);
      setLoading(false);
    }
    else if (!validateInput()) {
      console.log("Invalid input, not loading.");
      setError(true);
      setLoading(false);
    }
    else if (data.session !== null) {
      console.log("User is authenticated");
      setError(false);
      setLoading(false);
      console.log(isSignedIn);
      setIsSignedIn(true);
      router.push("/");
    }
  };

  if (loading) {
    return (
      <View style={styles.rootContainer}>
        <LoadingIndicator />
      </View>
    );
  }

  return (
    <View style={styles.rootContainer}>
      {/*TODO: refactor the CSS of this button later*/}
      <View style={styles.header}>
        <Text numberOfLines={2} style={styles.headerText}>
          Sign In
        </Text>
      </View>

      <View style={{ justifyContent: "center", alignItems: "center" }}>
        <View style={styles.inputWrapper}>
          <Text style={{ marginLeft: 12, color: "black" }}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={(text) => handleEmailChange(text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        <View style={styles.inputWrapper}>
          <Text style={{ marginLeft: 12, color: "black" }}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={(text) => handlePasswordChange(text)}
            secureTextEntry
          />
          {error && (
            <Text style={{ alignSelf: "center", color: "red" }}>
              Email or password is incorrect.
            </Text>
          )}
        </View>
        <Text
          style={{ color: "black", marginBottom: "7%", alignSelf: "center" }}
        >
          Don't have an account?{" "}
          <Link style={{ color: "#F76E6E" }} href="/auth/create-account/">
            Sign Up
          </Link>
        </Text>
      </View>
      <View
        style={{
          alignItems: "center",
          justifyContent: "space-evenly",
          gap: 15,
        }}
      >
        <TouchableOpacity style={styles.buttonWrapper} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.appleButtonWrapper}>
          <Image source={require("../../../assets/bi_apple.png")} />
          <Text style={styles.providerButtonText}>Continue With Apple</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.googleButtonWrapper}>
          <Image source={require("../../../assets/devicon_google.png")} />
          <Text style={styles.providerButtonText}>Continue With Google</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    display: "flex",
    flexDirection: "column",
    paddingHorizontal: 28,
    paddingVertical: 60,
    height: "100%",
    width: "100%",
    backgroundColor: "#f5f5f5",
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
    color: "#FF5A5F",
    fontSize: 40,
    fontWeight: "800",
    textAlign: "center",
    flexWrap: "wrap",
  },
  inputWrapper: {
    width: "80%",
    marginVertical: 3,
  },
  input: {
    color: "black",
    height: 40,
    margin: 12,
    padding: 10,
    backgroundColor: "white",
    borderRadius: 6,
    borderColor: "black",
    borderWidth: 1,
  },
  buttonProviderContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 7,
    marginVertical: 25,
    width: "55%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buttonContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 7,
    marginVertical: 25,
    width: "55%",
    alignItems: "center",
  },
  passwordInputWrapper: {
    flexDirection: "column",
    width: "100%",
    alignItems: "center",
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
    gap: 10,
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
    gap: 10,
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
    gap: 10,
  },
  providerButtonText: {
    color: "white",
    textAlign: "center",
  },
});

export default SignInPage;
