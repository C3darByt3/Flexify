import {StyleSheet, Text, View} from "react-native";
import supabaseClient from "@/supabase/supabase";
import {useAccountStore} from "@/utils/AccountStore";
import React from "react";

//This component will ask a first time user to create a workout plan or choose a pre-made plan
export default function WorkoutSetup() {
    //fetching user data from the global store
    const user = useAccountStore((state) => state.user);

    //updating the user's workout plan in the database
    const updateWorkoutPlan = async () => {
        //TODO: Update the user's workout plan in the database from user input.
        const {data, error} = await supabaseClient.from("workout_plans").update({
            name: "New Workout Plan",
            description: "This is a new workout plan",
        });
    };

    return (
        <View style={styles.rootContainer}>
            <Text>
                Please select a workout plan or create a new one to get started
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flex: 1,
        alignItems: "center",
    },
});
