import React from "react";
import {FlatList, Image, Pressable, StyleSheet, Text, View} from "react-native";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {router} from "expo-router";

export default function WorkoutRoutinesPage() {
    //console.log("mounting workout routines page");

    const account = useUserBoundStore((state) => state.account);

    //fetching user profile data from the global store.
    const profile = useUserBoundStore((state) => state.profile);
    const updateProfile = useUserBoundStore((state) => state.updateProfile);

    const workoutPlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const updateUserWorkoutPlans = useWorkoutPlansStore((state) => state.updateUserWorkoutPlans);

    const handleRoutineItemPage = (action: string) => {
        // Navigating to the routine item page
        router.push(`/(app)/user/${action}`);
    }

    console.log("at routines page: workout plan>", workoutPlans);

    return (
        <View style={{alignItems: "center", flex: 1, marginTop: 60, marginHorizontal: 26}}>
            <View style={styles.rootContainer}>
                <View style={styles.headerBar}>
                    <Pressable onPress={() => handleRoutineItemPage('edit')}>
                        <Text style={{color: "#F76E6E"}}>Edit</Text>
                    </Pressable>
                    <Text style={styles.headerText}>Routines</Text>
                    <Pressable onPress={() => handleRoutineItemPage('add')}>
                        <Image
                            source={require('assets/AddRoutines.png')}
                            height={24}
                            width={24}
                        />
                    </Pressable>
                </View>
                {/*Conditionally checking if workout plans have already been made, if not then we will show
                nothing, however if there is then we will display them.*/}
                {Object.keys(workoutPlans).length === 0 ? (
                    <View
                        style={{justifyContent: 'center', alignItems: 'center', alignSelf: 'center', flex: 1}}>
                        <Image source={require('assets/fa6-solid_dumbbell.png')}/>
                        <Text style={{fontSize: 12}}> No Workouts Made.</Text>
                    </View>
                ) : (
                    <FlatList
                        data={Object.keys(workoutPlans)}
                        style={{width: '100%'}}
                        renderItem={({item: key}) => (
                            <View style={{
                                flexDirection: 'column',
                                backgroundColor: 'white',
                                width: '100%',
                                paddingHorizontal: 10,
                                paddingVertical: 12,
                                borderRadius: 8,
                                marginVertical: 10,
                            }}>
                                <Text>{workoutPlans[key].workoutName}</Text>
                                <Text>{workoutPlans[key].description}</Text>
                                {workoutPlans[key].exercises.map((exercise) => (
                                    <View key={exercise.id} style={{width: '100%'}}>
                                        <Text>{exercise.name}</Text>
                                        <Text>{exercise.instructions}</Text>
                                        <Text>{exercise.sets}</Text>
                                        <Text>{exercise.reps}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                        keyExtractor={(item) => item}
                    />
                )}
            </View>
        </View>

    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flexDirection: "column",
        alignItems: "center",
        height: "100%",
        width: "100%",
    },
    headerBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "100%",
        flex: 0
    },
    headerText: {
        fontSize: 16,
        fontWeight: "700",
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
    },
    logWorkoutButton: {
        width: '100%',
        padding: 10,
        backgroundColor: '#F76E6E',
        borderRadius: 4,
        alignSelf: 'flex-end',
    },
    logWorkoutButtonText: {
        color: 'black',
        fontSize: 16,
    },
    profileImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    userInfo: {
        marginLeft: 10,
    },
    fullName: {
        fontSize: 16
    },
    notificationIcon: {
        position: 'absolute',
        right: 10,
    },

});
