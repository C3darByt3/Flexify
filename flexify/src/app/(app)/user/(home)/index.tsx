import {Image, StyleSheet, Text, View} from "react-native";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import React, {useEffect} from "react";

export default function HomePage() {
    console.log("mounting index home page");
    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);

    //testing the workout plans store
    const {userWorkoutPlans} = useWorkoutPlansStore();
    const {addUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateExercise} = useWorkoutPlansStore();
    //console.log("user workout plans are: ", userWorkoutPlans);
    console.log("account state is: ", account);

    if (Object.keys(userWorkoutPlans).length !== 0) {
        //console.log(userWorkoutPlans["123"].exercises);

    }

    useEffect(() => {
        const updateStuff = () => {
            addUserWorkoutPlan({
                id: "123",
                userId: "1",
                workoutName: "New Workout",
                description: "New Workout Description",
                exercises: [],
                isEditable: true,
            });
            updateUserWorkoutPlan("123", {
                workoutName: "updated workout name"
            });
            updateExercise('123', '1', {
                name: 'updating the exercise name',
                instructions: 'Exercise Instructions',
                sets: 3,
                reps: 10
            });

        }
        //updateStuff();
    }, [])

    return (
        <View style={styles.rootContainer}>
            <View style={styles.homeHeader}>
                <Image
                    style={{
                        backgroundColor: "black",
                        width: 54,
                        height: 54,
                        borderRadius: 50,
                        flex: 0,
                    }}
                    source={require("../../../../../assets/courage.jpeg")}
                    width={24}
                    height={24}
                    resizeMethod="resize"
                />
                <View
                    style={{alignItems: "flex-start", flex: 1, paddingHorizontal: 26}}
                >
                    <Text>Welcome Back</Text>
                    <Text style={{fontWeight: "bold", fontSize: 18}}>
                        {account.full_name || "Full Name"}
                    </Text>
                </View>
                <View>
                    <Image
                        source={require("../../../../../assets/notifications-icon.png")}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        alignItems: "center",
        paddingTop: 60,
        paddingHorizontal: 26,
        height: "100%",
    },
    homeHeader: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
    },
});
