import { Redirect, Slot } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import supabaseClient from "../../supabase/supabase";

//intermediate page to check if user already has an account or is already logged in,
//if not, redirect to sign up page
export default function AppLayout() {
  console.log("mounting app layout");
  const [isLoading, setIsLoading] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    //function to fetch session from localstorage in mobile device
    //risky, but for now, we will use this method
    //(https://supabase.com/docs/reference/javascript/auth-getsession)
    const fetchSession = async () => {
      //fetching session from localstorage
      setIsLoading(true);
      const { data, error } = await supabaseClient.auth.getSession();

      console.log("app layout: ", data);
      console.log(data.session);

      if (error) console.log("Error: ", error);

      //if no session, redirect to sign up page
      if (data.session === null) {
        setIsSignedIn(false);
      } else if (data.session) {
        setIsSignedIn(true);
      }
      setIsLoading(false);
    };
    fetchSession();
  }, []);

  //if loading, display loading text
  if (isLoading) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!isSignedIn) return <Redirect href="/auth" />;

  //if not loading, display the app layout
  return <Slot />;
}
