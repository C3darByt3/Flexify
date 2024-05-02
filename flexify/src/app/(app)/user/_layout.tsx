import {Stack} from "expo-router";
import BackBtn from "@/components/BackBtn";
import React from "react";

export default function HomePageLayout() {

    return (
        <Stack screenOptions={{
            headerBackTitleVisible: true,
            headerBackTitle: 'Back',
        }}>
            <Stack.Screen name="(home)" options={{headerShown: false, headerBackTitleVisible: false}}/>
            <Stack.Screen name={'[routineItem]'} options={{
                headerShown: true,
                title: '',
                headerLeft: () => (
                    <BackBtn/>

                )
            }}/>
            <Stack.Screen
                name={'exercise/[bodyPart]'}
                options={{
                    headerShown: true,
                    headerBackVisible: true,
                    title: 'Exercises',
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
