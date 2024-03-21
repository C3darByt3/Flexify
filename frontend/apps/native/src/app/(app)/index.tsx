import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { useQuery } from "@tanstack/react-query";
import LoadingIndicator from "../../components/LoadingIndicator";
import supabaseClient from "../../supabase/supabase";

//creating root page, WIP
export default function Page() {
  console.log("mounting app index page");
  //const session = supabaseClient.auth.getUser();
  const [user, setUser] = useState(null);

  //const [loading, setLoading] = useState(false);

  const fetchUser = async () => {
    const res = (await supabaseClient.auth.getSession()).data.session?.user;
    console.log("user is: ", res);

    return res;
  };

  const { data, error, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
  });

  console.log("user data is: ", data);

  if (isLoading) <LoadingIndicator />;

  if (data) return <Redirect href={`/user/`} />;
}
