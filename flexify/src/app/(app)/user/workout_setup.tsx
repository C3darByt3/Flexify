import {StyleSheet, Text, View} from "react-native";
import supabaseClient from "@/supabase/supabase";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import React, {useEffect} from "react";


//This component will ask a first time user to create a workout plan or choose a pre-made plan
export default function WorkoutSetup() {

    //fetching user data from the global store
    const user = useUserBoundStore((state) => state.account)
    const updateUser = useUserBoundStore((state) => state.updateAccount)

    const workoutplans = useUserBoundStore((state) => state.profile)
    const udpateWorkoutPlan = useUserBoundStore((state) => state.updateProfile)

    const {userWorkoutPlans, updateUserWorkoutPlans} = useWorkoutPlansStore((state) => state);

    console.log("At WorkoutSetup.tsx")

    console.log(userWorkoutPlans, updateUserWorkoutPlans)

    //updating the user's workout plan in the database
    const updateWorkoutPlan = async () => {
        //TODO: Update the user's workout plan in the database from user input.
        const {data, error} = await supabaseClient.from("workout_plans").update({
            name: "New Workout Plan",
            description: "This is a new workout plan",
        });
    };

    useEffect(() => {
        //fetchWorkoutsFromApi('biceps');
        //update the user's workout plan in the database
        updateUserWorkoutPlans([
            {
                id: "1234",
                userId: "12344",

            },
            {
                id: "1234",
                userId: "12344",
                description: "This is a new workout plan",

            },
        ]);
    }, []);

    return (
        <View style={styles.rootContainer}>
            <Text>
                Please select a workout plan or create a new one to get started
            </Text>
            <View>

            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flex: 1,
        alignItems: "center",
    },
});
