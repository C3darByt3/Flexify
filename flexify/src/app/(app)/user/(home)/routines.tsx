import React, {useState} from "react";
import {FlatList, Image, Linking, Pressable, StyleSheet, Text, View} from "react-native";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {router} from "expo-router";
import Animated, {BounceInRight, BounceOutRight, useSharedValue, withSpring} from "react-native-reanimated";
import supabaseClient from "@/supabase/supabase";

export default function WorkoutRoutinesPage() {

    const [isEditing, setIsEditing] = useState(false);

    const width = useSharedValue('100%');

    const workoutPlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const {deleteUserWorkoutPlan} = useWorkoutPlansStore();
    const handleRoutineItemPage = (action: string) => {
        // Navigating to the routine item page
        router.push(`/(app)/user/${action}`);
    }

    const editRoutine = () => {
        setIsEditing(!isEditing)

        width.value = withSpring('90%');
    }

    const handleUpdateRoutine = (index: string) => {
        //Navigating to the routine item page with the index of the routine to be updated
        router.push(`/(app)/user/${workoutPlans[index].id}`)
    }

    const handleDeleteRoutine = async (id: string) => {
        //Deleting the routine from the workout plan

        console.log('deleting routine', id);
        const {error} = await supabaseClient
            .from('routine_plans')
            .delete()
            .eq('id', id);
        if (error) {
            console.log('error deleting routine', error);
        }

        console.log('deleting routine in store', id);
        deleteUserWorkoutPlan(id);
    }

    console.log("at routines page: workout plan>", workoutPlans);

    return (
        <View style={{alignItems: "center", flex: 1, marginTop: 60, marginHorizontal: 26}}>
            <View style={styles.rootContainer}>
                <View style={styles.headerBar}>
                    <Pressable onPress={() => editRoutine()}>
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
                        <Pressable onPress={() => Linking.openURL('https://youtu.be/1RMPjfgH1W0?si=5rtR1gvw_9T2d2_8')}>
                            <Text style={{color: '#F76E6E'}}>Press here for help with routines.</Text>
                        </Pressable>
                    </View>
                ) : (
                    <FlatList
                        data={Object.keys(workoutPlans)}
                        style={{width: '100%'}}
                        extraData={workoutPlans}
                        renderItem={({item: key}) => (
                            <View style={{
                                flexDirection: 'row',
                                backgroundColor: 'white',
                                width: '100%',
                                borderRadius: 8,
                                marginVertical: 10,
                            }}>
                                <Animated.View style={{
                                    width: width,
                                    paddingHorizontal: 10,
                                    paddingVertical: 16,
                                }}
                                               onTouchEndCapture={() => handleUpdateRoutine(key)}
                                >
                                    <Text>{workoutPlans[key].workoutName}</Text>
                                </Animated.View>
                                {isEditing && (
                                    <Animated.View entering={BounceInRight} exiting={BounceOutRight}
                                                   style={{
                                                       backgroundColor: 'red',
                                                       width: '10%',
                                                       height: '100%',
                                                       borderTopRightRadius: 8,
                                                       borderBottomRightRadius: 8,
                                                       justifyContent: 'center',
                                                   }}>
                                        <Pressable style={{alignItems: 'center', justifyContent: 'center'}}
                                                   onPress={() => handleDeleteRoutine(workoutPlans[key].id)}>
                                            <Image style={{justifyContent: 'center', alignItems: 'center'}}
                                                   source={require('assets/trashcan.png')} height={24} width={24}/>
                                        </Pressable>
                                    </Animated.View>
                                )}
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
