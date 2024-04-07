import { Stack } from "expo-router";
import { Text, View, StyleSheet } from "react-native";
import { useQuery, useQueries } from "@tanstack/react-query";
import supabaseClient from "../../../supabase/supabase";
import { useAccountStore } from "../../../utils/AccountStore";
import LoadingIndicator from "../../../components/LoadingIndicator";
import { useEffect } from "react";
import React from "react";

export default function HomePageLayout() {
  const user = useAccountStore((state) => state.user);
  const setUser = useAccountStore((state) => state.updateUser);
  console.log("mounting home page layout");

  //fetching from profiles table
  const fetchUserFromProfileDB = async () => {
    try {
      const { data, error } = await supabaseClient
        .from("profiles")
        .select("full_name, username")
        .eq("id", user.id)
        .single();
      console.log("user data is: ", data);
      return data;
    } catch (e) {
      console.log(e);
    }
  };

  const fetchUserProgress = async () => {
    console.log("fetching user progress");
    try {
      const { data, error } = await supabaseClient
        .from("user_progress")
        .select("*")
        .eq("user_id", user.id)
        .single();

      console.log("user progress data is: ", data);
      return data;
    } catch (e) {
      console.log(e);
    }
  };

  const [userQuery, userProgressQuery] = useQueries({
    queries: [
      {
        queryKey: [user.id],
        queryFn: fetchUserFromProfileDB,
      },
      {
        queryKey: [user.id],
        queryFn: fetchUserProgress,
      },
    ],
  });

  useEffect(() => {
    const updateUser = async () => {
      try {
        setUser({
          ...user,
          full_name: userQuery.data?.full_name,
          username: userQuery.data?.username,
        });
      } catch (e) {
        console.log(e);
      }
    };
    updateUser();
  }, [userQuery.data]);

  if (userQuery.isLoading && userProgressQuery.isLoading) {
    return <LoadingIndicator />;
  }

  return (
    <Stack>
      <Stack.Screen name="(home)" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 60,
    height: "100%",
  },
});
