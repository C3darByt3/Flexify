import {Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import React, {useEffect, useState} from "react";
import {router, useLocalSearchParams} from "expo-router";
import {useQuery} from "@tanstack/react-query";
import LoadingIndicator from "@/components/LoadingIndicator";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {Exercise, Workout} from "@/types/WorkoutPlan";
import {v4 as uuid} from "uuid";
import supabaseClient from "@/supabase/supabase";
import Animated, {BounceIn, BounceInDown} from 'react-native-reanimated';

let currExercise: Exercise = {
    id: "1",
    name: "",
    instructions: "Instructions",
    sets: 0,
    reps: 0,
    weight: 0
};

let currWorkout: Workout | undefined;

export default function BodyPartPage() {

    //getting local params
    const {bodyPart} = useLocalSearchParams();
    const rawBodyPart = Array.isArray(bodyPart) ? bodyPart[0] : String(bodyPart ?? '');
    const bodyPartName = decodeURIComponent(rawBodyPart);

    const [isClicked, setIsClicked] = useState({});
    const workoutPlans = useWorkoutPlansStore((state) => state.userWorkoutPlans);
    const updateUserWorkoutPlan = useWorkoutPlansStore((state) => state.updateUserWorkoutPlan);
    const {addExercise} = useWorkoutPlansStore((state) => state);
    const account = useUserBoundStore((state) => state.account);

    const [sets, setSets] = useState('');
    const [reps, setReps] = useState('');
    const [weight, setWeight] = useState('');

    const findValidWorkout = () => {
        currWorkout = Object.values(workoutPlans).find((workout) => workout.isEditable);
        console.log('finding valid workout: ', currWorkout?.id)

    }

    const updateRoutinesTable = async () => {
        const {data, error} = await supabaseClient
            .from('routine_plans')
            .upsert([
                {
                    id: currWorkout?.id,
                    user_id: account.id,
                    name: currWorkout?.workoutName,
                    description: currWorkout?.description
                }
            ]);
        if (error) {
            console.error('Error inserting workout: ', error.message);
        } else {
            console.log('Workout inserted successfully: ', data);
        }

    }

    const updateExercisesTable = async () => {
        const {data, error} = await supabaseClient
            .from('exercises')
            .insert([
                {
                    id: uuid(),
                    exerciseapiid: currExercise.id,
                    routinekey: currWorkout?.id,
                    name: currExercise.name,
                    instructions: currExercise.instructions,
                    sets: currExercise.sets,
                    reps: currExercise.reps,
                    weight: currExercise.weight
                }
            ]);
        if (error) {
            console.error('Error inserting exercise: ', error.message);
        } else {
            console.log('Exercise inserted successfully: ', data);
        }
    }

    console.log('currWorkout:', currWorkout);
    console.log('currExercise:', currExercise);

    const fetchBodyPartExercises = async () => {
        const url = `https://oss.exercisedb.dev/api/v1/exercises?bodyParts=${encodeURIComponent(bodyPartName)}&limit=10`;

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const result = await response.json();
        const items = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [];
        return items.map((item: any) => ({
            id: item.exerciseId ?? item.id ?? uuid(),
            name: item.name ?? '',
            gifUrl: item.gifUrl ?? '',
            instructions: Array.isArray(item.instructions) ? item.instructions : [],
        }));
    }

    const {isLoading, data, error} = useQuery({
        queryKey: [bodyPart],
        queryFn: fetchBodyPartExercises
    })

    const handleIsClicked = (index) => {
        setIsClicked(prevState => ({
            ...prevState,
            [index]: !prevState[index]
        }));
    }

    useEffect(() => {
        if (Array.isArray(data)) {
            const initialState = data.reduce((acc, item, index) => {
                acc[index] = true;
                return acc;
            }, {})
            setIsClicked(initialState);
        }
    }, [data]);

    const handleAddExercise = async (index) => {
        console.log('Exercise added');
        //find the workout plan that is editable and add the exercise to it.
        currExercise = {
            ...currExercise,
            name: data[index].name,
            instructions: data[index].instructions?.[0] ?? '',
            id: data[index].id,
            sets: Number(sets) || 0,
            reps: Number(reps) || 0,
            weight: Number(weight) || 0,
        }


        findValidWorkout();

        if (currWorkout) {
            console.log('updating workout plans and exercises')
            addExercise(currWorkout.id, currExercise.id, currExercise);
            updateUserWorkoutPlan(currWorkout.id, {isEditable: false});
            await updateRoutinesTable();
            await updateExercisesTable();
        }
        router.push('/(app)/user/(home)/routines');
    }

    if (isLoading) {
        return <LoadingIndicator/>
    }
    if (error || !Array.isArray(data)) {
        return (
            <View style={styles.rootContainer}>
                <Text>Error loading exercises for {bodyPartName}.</Text>
            </View>
        );
    }
    return (
        <ScrollView contentContainerStyle={styles.rootContainer}>
            {<Text style={styles.headerText}>{bodyPartName}</Text>}

            {data.map((item, index) => (
                <Animated.View entering={BounceIn} style={styles.exerciseItem} key={index}>
                    <Pressable onPress={() => handleIsClicked(index)}
                          style={{flexDirection: 'row', justifyContent: 'space-evenly'}}>
                        {isClicked[index] ? (
                            <Image style={{flex: 0}} source={require('assets/ep_arrow-up-bold.png')}/>) : (
                            <Image style={{flex: 0, transform: [{rotate: '180deg'}]}} source={require('assets/ep_arrow-up-bold.png')}/>)}
                        <Text style={{textAlign: 'center', flex: 1}}>
                            {item.name}
                        </Text>
                    </Pressable>

                    {!isClicked[index] && (
                        <Animated.View entering={BounceInDown} style={{alignItems: 'center', gap: 10}}>
                            <Image source={{uri: item.gifUrl}} style={{width: 150, height: 150}}/>
                            <Text style={{textAlign: 'center'}}>
                                {item.instructions?.[0] ?? ''}
                            </Text>
                            <TextInput
                                style={styles.modalInput}
                                placeholder="Enter number of sets"
                                keyboardType="numeric"
                                onChangeText={(text) => setSets(text)}
                            />
                            <TextInput
                                style={styles.modalInput}
                                placeholder="Enter number of reps"
                                keyboardType="numeric"
                                onChangeText={(text) => setReps(text)}
                            />
                            <TextInput
                                style={styles.modalInput}
                                placeholder="Enter weight"
                                keyboardType="numeric"
                                onChangeText={(text) => setWeight(text)}
                            />
                            <Pressable style={styles.modalButton} onPress={() => handleAddExercise(index)}>
                                <Text>Add Exercise</Text>
                            </Pressable>
                        </Animated.View>
                    )}
                </Animated.View>
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        flexDirection: "column",
        alignItems: "center",
        marginTop: 20,
        paddingBottom: 36,
    },
    headerText: {
        textAlign: 'center',
        fontSize: 32,
        fontWeight: "700",

    },
    exerciseItem: {
        padding: 20,
        width: '85%',
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 1,
        marginVertical: 5
    },
    addExerciseBtn: {
        padding: 20,
        backgroundColor: 'green',
        borderRadius: 8,

    },
    modalInput: {
        width: '100%',
        height: 40,
        borderColor: 'black',
        borderWidth: 1,
        marginBottom: 20,
        padding: 10,
        borderRadius: 7,
    },
    modalButton: {
        width: '100%',
        padding: 10,
        backgroundColor: '#F76E6E',
        borderRadius: 6,
        alignItems: 'center',
    },
})