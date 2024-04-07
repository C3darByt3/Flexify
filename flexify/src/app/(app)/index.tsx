import { Redirect, router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import LoadingIndicator from "../../components/LoadingIndicator";
import supabaseClient from "../../supabase/supabase";
import { useAccountStore } from "../../utils/AccountStore";
import { useEffect } from "react";
import React from "react";

const fetchUser = async () => {
  const res = (await supabaseClient.auth.getSession()).data.session?.user;
  //console.log("user is: ", res);

  return !res ? null : res;
};

//creating root page, WIP
export default function AppPage() {
  console.log("mounting app index page");
  const user = useAccountStore((state) => state.user);
  const setUser = useAccountStore((state) => state.updateUser);
  //const session = supabaseClient.auth.getUser();

  const { data, error, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: fetchUser,
  });

  useEffect(() => {
    const updateUser = async () => {
      console.log("running useEffect");
      try {
        setUser({
          ...user,
          id: data?.id,
          email: data?.email,
        });
      } catch (e) {
        console.log(e);
      }
    };
    updateUser();
  }, [data]);

  //console.log("user data is: ", data);

  if (data) {
    return <Redirect href={`/user/`} />;
  }
  if (isLoading) return <LoadingIndicator />;
}
