import { Redirect, Slot } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import LoadingIndicator from "@/src/components/LoadingIndicator";

import supabaseClient from "../../supabase/supabase";
import { useAuthStore } from "../../utils/authStore";
import React from "react";
//intermediate page to check if user already has an account or is already logged in,
//if not, redirect to sign up page

const fetchSession = async () => {
  const res = await supabaseClient.auth.getSession();
  console.log("app layout>: ", res);
  //console.log(res.data.session);
  return res.data;
};

export default function AppLayout() {
  console.log("mounting app layout");
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const { data, error, isLoading } = useQuery({
    queryKey: [isSignedIn],
    queryFn: fetchSession,
  });

  //console.log("data is: ", data);
  //if loading, display loading text
  if (isLoading) {
    return <LoadingIndicator />;
  }

  console.log("session is: ", data?.session);

  if (data?.session === null || data?.session === undefined) {
    return <Redirect href="/auth/" />;
  }

  //if not loading, display the app layout
  return <Slot />;
}
