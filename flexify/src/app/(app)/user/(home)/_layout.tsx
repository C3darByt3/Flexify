import {Entypo, MaterialCommunityIcons} from "@expo/vector-icons";
import {Tabs} from "expo-router";
import React from "react";

export default function HomePageLayout() {
    return (
        <Tabs screenOptions={{tabBarActiveTintColor: "#F76E6E"}}>
            <Tabs.Screen
                name="routines"
                options={{title: "Routines", headerShown: false}}
            />
            <Tabs.Screen
                name="progress"
                options={{title: "Progress", headerShown: false}}
            />
            <Tabs.Screen
                name="index"
                options={{
                    title: "Home",
                    headerShown: false,
                    tabBarIcon: ({color}) => (
                        <Entypo name="home" size={24} color={color}/>
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({color}) => (
                        <MaterialCommunityIcons name="account" size={24} color={color}/>
                    ),
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{title: "Settings", headerShown: false}}
            />
        </Tabs>
    );
}
