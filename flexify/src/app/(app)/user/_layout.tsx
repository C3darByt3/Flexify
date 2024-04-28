import {Stack} from "expo-router";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import BackBtn from "@/components/BackBtn";
import React from "react";

export default function HomePageLayout() {
    //fetching user data from the global store
    const user = useUserBoundStore((state) => state.account)
    const setUser = useUserBoundStore((state) => state.updateAccount);

    //console.log("at user layout, user is: ", user);

    return (
        <Stack screenOptions={{
            headerBackTitleVisible: true,
            headerBackTitle: 'Back',
        }}>
            <Stack.Screen name="(home)" options={{headerShown: false, headerBackTitleVisible: false}}/>
            <Stack.Screen
                name="workout_setup"
                options={{headerTitle: "Plan Setup"}}
            />
            <Stack.Screen name={'[routineItem]'} options={{
                headerShown: true,
                headerLeft: () => (
                    <BackBtn/>

                )
            }}/>
            <Stack.Screen
                name={'exercise/[bodyPart]'}
                options={{
                    headerShown: true,
                    headerBackVisible: true,
                }}
            />
            <Stack.Screen
                name={'modal'}
                options={{
                    presentation: 'modal',
                    headerShown: false,
                }}
            />
        </Stack>
    );
}
