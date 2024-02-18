import { Redirect, Slot } from "expo-router";
import { useState, useEffect } from "react";
import { View, Text } from "react-native";

import supabaseClient from "../../supabase/supabase";

//intermediate page to check if user already has an account or is already logged in,
//if not, redirect to sign up page
export default function AppLayout() {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    //function to fetch session from localstorage in mobile device
    //risky, but for now, we will use this method
    //(https://supabase.com/docs/reference/javascript/auth-getsession)
    const fetchSession = async () => {
      //fetching session from localstorage
      const { data, error } = await supabaseClient.auth.getSession();

      console.log(data);

      if (error) console.log(error);

      //if no session, redirect to sign up page
      if (!data.session) {
        return <Redirect href="/sign-up" />;
      }

      setIsLoading(false);
    };
    fetchSession();
  }, []);

  //if loading, display loading text
  if (isLoading) {
    return (
      <View>
        <Text>Loading..</Text>
      </View>
    );
  }

  //if not loading, display the app layout
  return <Slot />;
}
