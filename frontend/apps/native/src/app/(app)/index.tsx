import { Redirect } from "expo-router";
import { useEffect } from "react";
import { StyleSheet } from "react-native";

import supabaseClient from "../../supabase/supabase";

//creating root page, WIP
export default function Page() {
  //const session = supabaseClient.auth.getUser();

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabaseClient.auth.getUser();
      console.log("user is: ", user);
    };
    const signOut = async () => {
      console.log("Signing out");
      await supabaseClient.auth.signOut();
    };
    fetchUser();
  }, []);

  return <Redirect href="/user/user1" />;
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 50,
  },
  container: {
    flex: 1,
    alignItems: "center",
    gap: 20,
  },
  main: {
    flex: 1,
    alignItems: "center",
  },
  image: {
    width: 200,
    height: 200,
  },
  buttonWrapper: {
    marginTop: 50,
  },
  buttonContainer: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    backgroundColor: "white",
    margin: 30,
    borderRadius: 12,
    text: "black",
  },
});
