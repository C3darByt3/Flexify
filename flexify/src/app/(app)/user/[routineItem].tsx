import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from "react-native";
import React, {useEffect, useState} from "react";
import {router, useLocalSearchParams} from "expo-router";
import {Workout} from "@/types/WorkoutPlan";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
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
    //console.log('action:', routineItem);

    const workoutPlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const {addUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateUserWorkoutPlan} = useWorkoutPlansStore();
    const profile = useUserBoundStore((state) => state.profile);
    const account = useUserBoundStore((state) => state.account);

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

    console.log('routine plan:', routineObj);

    console.log('global routine plans:', workoutPlans);
    //console.log('routine plans size:', Object.keys(workoutPlans).length);

    // Function to handle adding a workout
    const handleAddWorkout = () => {
        //before adding the workout, we will navigate to the exercise page to add exercises to the workout.

        router.push('/(app)/user/modal');
    };

    useEffect(() => {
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
        <ScrollView contentContainerStyle={styles.rootContainer}>
            <View>
                <Text style={{fontSize: 24, fontWeight: "700", marginBottom: 20}}
                >{routineObj.workoutName}</Text>
            </View>


            <View style={styles.container}>
                {routineObj.exercises.length > 0 ?
                    routineObj.exercises.map((exercise) => {
                        return (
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
                        )

                    }) : (
                        <View style={{justifyContent: 'center', alignItems: 'center', padding: 20}}>
                            <Text>No exercises added.</Text>
                        </View>
                    )
                }

            </View>

            {/*Render added exercises here.*/}

            <Pressable style={styles.addExerciseBtn} onPress={handleAddWorkout}>
                <Text style={{color: "red"}}>Add Exercise</Text>
            </Pressable>

        </ScrollView>
    )
}

const styles = StyleSheet.create({
    rootContainer: {
        flexDirection: "column",
        alignItems: "center",
        height: "100%",
        marginHorizontal: 26,
        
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