import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View, Text } from "react-native";

import supabaseClient from "../../supabase/supabase";

//creating root page, WIP
export default function Page() {
  console.log("mounting app index page");
  //const session = supabaseClient.auth.getUser();
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    //setLoading(true);

    const fetchUser = async () => {
      const getUser = (await supabaseClient.auth.getSession()).data.session?.user;
      console.log("user is: ", getUser);

      if (getUser) {
        setUser(getUser);
      }
    };
    //testing sign out functionality, removing later.
    const signOut = async () => {
      console.log("Signing out");
      await supabaseClient.auth.signOut();
    };
    fetchUser();
  }, []);

  if (user) return <Redirect href={`/user/${user.id}`} />;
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
