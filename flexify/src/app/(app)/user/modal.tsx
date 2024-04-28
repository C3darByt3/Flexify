import {Image, Pressable, StyleSheet, Text, View} from "react-native";
import {router} from "expo-router";
import LoadingIndicator from "@/components/LoadingIndicator";
import React, {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {RAPID_API_EXERCISEDB_KEY} from "@env";

export default function Modal() {
    console.log('mounting modal')
    const isPresented = router.canGoBack();

    //states
    const [modalVisible, setModalVisible] = useState(false);
    const [workout, setWorkout] = useState('squat');
    const [sets, setSets] = useState('');
    const [reps, setReps] = useState('');
    const [weight, setWeight] = useState('');
    const [workoutImage, setWorkoutImage] = useState(require("assets/courage.jpeg")); // Default image
    const [description, setDescription] = useState('');


    const fetchBodyPartsFromApi = async () => {
        const url = 'https://exercisedb.p.rapidapi.com/exercises/bodyPartList';
        const options = {
            method: 'GET',
            headers: {
                'X-RapidAPI-Key': RAPID_API_EXERCISEDB_KEY,
                'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
            }
        };

        try {
            const response = await fetch(url, options);
            const result = await response.json();
            //console.log('result from API', result);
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

    //console.log(data ? `Data is: ${data}` : 'no data')

    // Function to handle closing the modal
    const handleCloseModal = () => {
        // Save the workout, sets, and reps to your data store here:
        //console.log('Exercise:', workout, '  # of sets:', sets, '  #of reps:', reps, '  weight:', weight);
        setModalVisible(false);
        router.back();
    };

    return (
        <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
                <Text onPress={handleCloseModal}>Cancel</Text>
                <Text>Select Exercise</Text>
                <Pressable>
                    <Image source={require('assets/AddRoutines.png')}></Image>
                </Pressable>
            </View>
            {/*Add exercises here*/}
            {isLoading ? (<LoadingIndicator></LoadingIndicator>) : (
                <View style={{width: '100%'}}>
                    {data && Array.isArray(data) ? data.map((bodyPartObj: string, index) => {
                        console.log(bodyPartObj);
                        return (
                            <View style={styles.exerciseView} key={index}
                                  onTouchStart={() => router.replace(`/(app)/user/exercise/${bodyPartObj}`)}
                            >
                                <Text>{bodyPartObj.charAt(0).toLocaleUpperCase() + bodyPartObj.slice(1)}</Text>
                            </View>
                        )
                    }) : <Text>Error fetching API Request</Text>}
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    modalContainer: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'white',
        height: '94%',
        width: '100%',
        bottom: 0,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 20,
    },
    modalContent: {
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 24,
        marginBottom: 20,
    },
    modalInput: {
        width: '100%',
        height: 40,
        borderColor: 'black',
        borderWidth: 1,
        marginBottom: 20,
        padding: 10,
    },
    modalButton: {
        width: '100%',
        padding: 10,
        backgroundColor: '#F76E6E',
        borderRadius: 4,
        alignItems: 'center',
    },
    modalButtonText: {
        color: 'black',
        fontSize: 16,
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