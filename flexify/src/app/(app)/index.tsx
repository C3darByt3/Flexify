import {Redirect} from "expo-router";
import {useQueries} from "@tanstack/react-query";
import LoadingIndicator from "@/components/LoadingIndicator";
import supabaseClient from "@/supabase/supabase";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import React, {useEffect} from "react";

//fetching user data from the database
const fetchUser = async () => {
    const res = (await supabaseClient.auth.getSession()).data.session?.user;
    console.log("user is: ", res);

    return !res ? null : res;
};

//creating root page, WIP
export default function AppPage() {
    console.log("mounting app index page");

    //fetching user data from the global store
    const user = useUserBoundStore((state) => state.account);
    const setUser = useUserBoundStore((state) => state.updateAccount);
    //const session = supabaseClient.auth.getUser();

    //fetching user workout plans from the database
    const fetchUserWorkoutPlans = async () => {
        console.log("fetching user workout plans");
        try {
            const {data, error} = await supabaseClient
                .from("workout_plans")
                .select("*")
                .eq("user_id", user.id)
                .single();

            console.log("user progress data is: ", data);
            return !data ? null : data;
        } catch (e) {
            console.log(e);
        }
    };

    //fetching user data and user workout plan data in parallel using react-query
    const [userQuery, userWorkoutPlanQuery] = useQueries({
        queries: [
            {
                queryKey: [user.id],
                queryFn: fetchUser,
            },
            {
                queryKey: [user.id],
                queryFn: fetchUserWorkoutPlans,
            },
        ],
    });

    useEffect(() => {
        console.log("running useEffect");
        //updating user data in the global store
        const updateUser = async () => {
            try {
                if (userQuery.data) {
                    setUser({
                        ...user,
                        id: userQuery.data.id,
                        email: userQuery.data.email,
                    });
                }
            } catch (e) {
                console.log(e);
            }
        };
        updateUser();
    }, [userQuery.data]);

    //console.log("user data is: ", data);

    if (userQuery.data) {
        return <Redirect href={`/user/`}/>;
    }

    if (userWorkoutPlanQuery.data?.user_id == undefined) {
        console.log("redirecting to workout setup");
        return <Redirect href={`/user/workout_setup`}/>;
    }

    if (userQuery.isLoading) return <LoadingIndicator/>;
}
