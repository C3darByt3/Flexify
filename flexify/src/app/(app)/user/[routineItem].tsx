import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from "react-native";
import React, {useEffect, useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {router, useLocalSearchParams} from "expo-router";
import {Workout} from "@/types/WorkoutPlan";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {v4 as uuid} from "uuid";
//adding exercise api body parts to array for ease of mapping, removing the need to hard code them.
const exerciseApiBodyParts = [
    'Chest',
    'Shoulders',
    'Arms',
    'Back',
    'Core',
    'Legs',

]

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

    console.log('workoutObj:', workoutObj);
    console.log('global routine plans:', workoutPlans);
    //console.log('routine plans size:', Object.keys(workoutPlans).length);

    //fetching exercises
    const fetchBodyPartsFromApi = async () => {
        const url = 'https://exercisedb.p.rapidapi.com/exercises/bodyPartList';
        const options = {
            method: 'GET',
            headers: {
                'X-RapidAPI-Key': '8542189d1cmsh97b63fe63e98362p1a7604jsnf97258eb8629',
                'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
            }
        };
        try {
            const response = await fetch(url, options);
            const result = await response.json();
            return result;
        } catch (error) {
            console.error(error);
        }
    }

    //useQuery hook to fetch body parts from the api
    const {isLoading, data, error} = useQuery({
        queryKey: ['exerciseApiBodyParts'],
        queryFn: fetchBodyPartsFromApi
    });

    console.log(data ? data : 'no data');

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
        marginTop: 20,
    },
    inputContainer: {
        backgroundColor: "white",
        width: '100%',
        borderRadius: 8,
        padding: 20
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
    exerciseView: {
        width: '100%',
        borderRadius: 8,
        padding: 15,
        borderTopWidth: 1,
        borderColor: "grey"
    }
})