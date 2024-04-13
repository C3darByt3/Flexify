import {Stack} from "expo-router";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import React from "react";

export default function HomePageLayout() {
    //fetching user data from the global store
    const user = useUserBoundStore((state) => state.account)
    const setUser = useUserBoundStore((state) => state.updateAccount);

    console.log("mounting home page layout");
    console.log("at user layout, user is: ", user);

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
