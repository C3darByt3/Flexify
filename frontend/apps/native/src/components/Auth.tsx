//Page will be merged with sign-in and sign-up pages(removing later)

import React, { useState } from "react";
import { Alert, StyleSheet, View, AppState } from "react-native";
import supabaseClient from "../supabase/supabase";
//importing account store
import { useAccountStore } from "../utils/AccountStore";

//Supabase will refresh the session automatically if the app is in the 'foreground'.

AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabaseClient.auth.startAutoRefresh();
  } else {
    supabaseClient.auth.stopAutoRefresh();
  }
});

const Auth = () => {
  const [loading, setLoading] = useState(false);
  //using account store global state
  const email = useAccountStore((state) => state.email);
  const updateEmail = useAccountStore((state) => state.updateEmail);

  const password = useAccountStore((state) => state.password);
  const updatePassword = useAccountStore((state) => state.updatePassword);

  //asynchrounous function to sign in with email
  const signInWithEmail = async () => {
    setLoading(true);
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      Alert.alert("Error", error.message);
      setLoading(false);
    }
    setLoading(false);
  };

  //asynchrounous function to sign up with email
  const signUpWithEmail = async () => {
    setLoading(true);
    const {
      data: { session },
      error,
    } = await supabaseClient.auth.signUp({
      email,
      password,
    });

    if (error) Alert.alert(error.message);
    if (!session) Alert.alert("Check email for verification link, jit");
    setLoading(false);
  };
};

export default Auth;
