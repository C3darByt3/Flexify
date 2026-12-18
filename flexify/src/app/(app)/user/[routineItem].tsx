import {FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from "react-native";
import React, {useEffect, useState} from "react";
import {router, useLocalSearchParams} from "expo-router";
import {Exercise, Workout} from "@/types/WorkoutPlan";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import supabaseClient from "@/supabase/supabase";
import {v4 as uuid} from "uuid";

let workoutObj: Workout = {
    userId: '',
    workoutName: '',
    id: '',
    description: 'adding description later.',
    exercises: [],
    isEditable: true,
};

//page to add a routine to a workout plan
export default function AddRoutinePage() {

    //basic state to hold the title of the routine
    const [title, setTitle] = React.useState('');

    const {routineItem} = useLocalSearchParams();

    const workoutPlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const {addUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateUserWorkoutPlan} = useWorkoutPlansStore();
    const account = useUserBoundStore((state) => state.account);

    //randomize session ID
    const generateSessionId = (): number => {
        return Math.floor(Math.random() * 1000);
    }


    const [routineObj, setRoutineObj] = useState<Workout>({
        userId: account.id,
        workoutName: '',
        id: '',
        description: 'adding description later.',
        exercises: [],
        isEditable: true,
    })

    if (routineItem === 'add') {
        console.log('adding workout plan id to obj');
        workoutObj = {
            ...workoutObj,
            id: uuid(),
            userId: account.id
        }


    }

    const handleLogWorkouts = async () => {

        const currentDate = new Date();

        try {
            console.log('attempting to log workout: ', routineObj)
            const exercisePromises = routineObj.exercises.map(async (exercise: Exercise) => {
                console.log('logging exercise:', exercise);
                const {data, error} = await supabaseClient
                    .from('routine_sessions')
                    .insert([
                        {
                            id: generateSessionId(),
                            user_id: account.id,
                            routine_plans_id: routineObj.id,
                            start_time: currentDate,
                            end_time: currentDate,
                            name: exercise.name,
                            sets: exercise.sets,
                            reps: exercise.reps,
                            weight: exercise.weight,

                        }
                    ]);
                if (error) {
                    console.log('error logging exercise:', error);
                    throw error;
                }
                console.log('logged exercise:', data);
            });
            await Promise.all(exercisePromises);

            router.back();

        } catch (e) {
            console.log('error logging workout:', e);
        }

    };

    console.log('routine plan:', routineObj);

    console.log('global routine plans:', workoutPlans);

    // Function to handle adding a workout
    const handleAddWorkout = () => {
        //before adding the workout, we will navigate to the exercise page to add exercises to the workout.

        router.push('/(app)/user/modal');
    };

    useEffect(() => {
        // Ensure only the currently opened routine is marked editable
        Object.values(workoutPlans).forEach((plan) => {
            if (plan.isEditable) {
                updateUserWorkoutPlan(plan.id, {isEditable: false});
            }
        });

        if (routineItem === 'add') {
            const newRoutineObj = {
                ...routineObj,
                id: uuid(),

            }
            setRoutineObj(newRoutineObj);
            addUserWorkoutPlan([newRoutineObj]);
        } else if (routineItem !== 'edit') {
            console.log('passing workout plan id as param: ', routineItem);
            const modifiedRoutinePlan = {
                ...workoutPlans[routineItem as string],
                isEditable: true
            }

            setRoutineObj(modifiedRoutinePlan);
            updateUserWorkoutPlan(routineItem as string, modifiedRoutinePlan);
        }
    }, []);

    useEffect(() => {
        //checking if the initial state is empty, if so then we will add the workout plan to the global store.
        if (routineObj.id) {
            const uppdatedRoutineObj = {
                ...routineObj,
                workoutName: title

            }
            setRoutineObj(uppdatedRoutineObj);
            updateUserWorkoutPlan(routineObj.id, uppdatedRoutineObj);
        }
    }, [title]);

    if (routineItem === 'add') {
        return (
            <ScrollView contentContainerStyle={styles.rootContainer}>
                <View>
                    <Text style={{fontSize: 24, fontWeight: "700", marginBottom: 20}}
                    >{title !== '' ? title : 'Routine'}</Text>
                </View>


                <View style={styles.inputContainer}>
                    <TextInput style={{
                        borderBottomWidth: 1,
                        borderBottomColor: 'grey',

                    }}
                               value={title}
                               onChangeText={setTitle}
                               placeholder={'Name'}

                    ></TextInput>
                </View>
                <Pressable style={styles.addExerciseBtn} onPress={handleAddWorkout}>
                    <Text style={{color: "red"}}>Add Exercise</Text>
                </Pressable>

            </ScrollView>
        )
    }

    return (
        <View style={styles.rootContainer}>
            <View>
                <Text style={{fontSize: 24, fontWeight: "700", marginBottom: 20}}
                >{routineObj.workoutName}</Text>
            </View>
            <FlatList
                data={routineObj.exercises}
                renderItem={({item: exercise}) => (
                    <View style={styles.exerciseView} key={exercise.id}>
                        <Text style={{
                            alignSelf: 'center',
                            fontSize: 16,
                            padding: 6,
                            fontWeight: '500'
                        }}>{exercise.name}</Text>
                        <Text>{exercise.instructions}</Text>
                        <Text>Sets: {exercise.sets}</Text>
                        <Text>Reps: {exercise.reps}</Text>
                        <Text>Weight: {exercise.weight}</Text>
                    </View>
                )}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.container}
                ListEmptyComponent={
                    <View style={{justifyContent: 'center', alignItems: 'center', padding: 20}}>
                        <Text>No exercises added.</Text>
                    </View>
                }
            />
            <Pressable style={styles.addExerciseBtn} onPress={handleAddWorkout}>
                <Text style={{color: "red"}}>Add Exercise</Text>
            </Pressable>
            <Pressable style={styles.addExerciseBtn} onPress={handleLogWorkouts}>
                <Text style={{color: "blue"}}>Log workout for today</Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    rootContainer: {
        flexDirection: "column",
        alignItems: "center",
        height: "100%",
        marginHorizontal: 26,
        paddingBottom: '5%'
    },
    container: {
        width: '100%',
        gap: 14
    },
    addExerciseBtn: {
        backgroundColor: "white",
        width: '100%',
        borderRadius: 8,
        padding: 15,
        marginTop: 20,
    },
    logWorkoutBtn: {
        backgroundColor: "white",
        width: '100%',
        borderRadius: 8,
        padding: 15,
        marginTop: 20,
    },
    workoutImage: {
        width: 200,
        height: 200,
        marginBottom: 20,
    },
    inputContainer: {
        width: '100%',
        marginBottom: 20
    },
    exerciseView: {
        width: '100%',
        borderRadius: 10,
        padding: 15,
        borderColor: "grey",
        backgroundColor: 'white',
    }
})