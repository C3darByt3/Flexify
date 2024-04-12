import {Stack} from "expo-router";
import supabaseClient from "@/supabase/supabase";
import {useAccountStore} from "@/utils/AccountStore";
import {useUserStore} from "@/utils/userStore";
import React from "react";

export default function HomePageLayout() {
    //fetching user data from the global store
    const user = useAccountStore((state) => state.user);
    const setUser = useAccountStore((state) => state.updateUser);

    const userProgress = useUserStore((state) => state.user);
    const updateUserProgress = useUserStore(
        (state) => state.updateUser
    );

    console.log("mounting home page layout");
    console.log("at user layout, user is: ", user);

    const updateProgressTable = async () => {
        try {
            const {data, error} = await supabaseClient
                .from("workout_plans")
                .select("*")
                .eq("user_id", user.id);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <Stack>
            <Stack.Screen name="(home)" options={{headerShown: false}}/>
            <Stack.Screen
                name="workout_setup"
                options={{headerTitle: "Plan Setup"}}
            />
        </Stack>
    );
}
