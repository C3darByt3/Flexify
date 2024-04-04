import { Stack } from "expo-router";
import { Text, View, StyleSheet } from "react-native";
import { useQuery } from "@tanstack/react-query";
import supabaseClient from "../../../supabase/supabase";
import { useAccountStore } from "../../../utils/AccountStore";
import LoadingIndicator from "../../../components/LoadingIndicator";
import { useEffect } from "react";
import React from "react";
const fetchUser = async () => {
  const res = await supabaseClient.auth.getUser();
  console.log("user is: ", res);
};

export default function HomePageLayout() {
  const user = useAccountStore((state) => state.user);
  const setUser = useAccountStore((state) => state.updateUser);
  console.log("mounting home page layout");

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
  const { data, error, isLoading } = useQuery({
    queryKey: [user.id],
    queryFn: fetchUserFromProfileDB,
  });

  useEffect(() => {
    const updateUser = async () => {
      try {
        setUser({
          ...user,
          full_name: data?.full_name,
          username: data?.username,
        });
      } catch (e) {
        console.log(e);
      }
    };
    updateUser();
  }, [data]);

  if (isLoading) {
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
