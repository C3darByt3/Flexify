import {Image, Pressable, ScrollView, StyleSheet, Text, View} from "react-native";
import {router} from "expo-router";
import LoadingIndicator from "@/components/LoadingIndicator";
import React, {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {useSafeAreaInsets} from "react-native-safe-area-context";

export default function Modal() {
    console.log('mounting modal')
    const insets = useSafeAreaInsets();
    const isPresented = router.canGoBack();

    //states
    const [modalVisible, setModalVisible] = useState(false);


    const fetchBodyPartsFromApi = async (): Promise<string[]> => {
        const url = 'https://oss.exercisedb.dev/api/v1/bodyparts';

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const result = await response.json();
        if (result?.data && Array.isArray(result.data)) {
            return result.data.map((bp: { name: string }) => bp.name);
        }
        if (Array.isArray(result)) {
            return result;
        }
        throw new Error('Unexpected body parts response');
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
        setModalVisible(false);
        router.back();
    };

    return (
        <View style={[styles.modalContainer, {paddingTop: Math.max(insets.top + 12, 20)}]}>
            <View style={styles.modalHeader}>
                <Text onPress={handleCloseModal}>Cancel</Text>
                <Text>Select Exercise</Text>
                <Pressable>
                    <Image source={require('assets/AddRoutines.png')}></Image>
                </Pressable>
            </View>
            {/*Add exercises here*/}
            {isLoading ? (<LoadingIndicator></LoadingIndicator>) : (
                <ScrollView style={{width: '100%'}}>
                    {data && Array.isArray(data) ? data.map((bodyPartObj: string, index) => {
                        console.log(bodyPartObj);
                        return (
                            <Pressable style={styles.exerciseView} key={index}
                                  onPress={() => router.replace(`/(app)/user/exercise/${encodeURIComponent(bodyPartObj)}`)}
                            >
                                <Text>{bodyPartObj.charAt(0).toLocaleUpperCase() + bodyPartObj.slice(1)}</Text>
                            </Pressable>
                        )
                    }) : <Text>Error fetching API Request</Text>}
                </ScrollView>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    modalContainer: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'white',
        flex: 1,
        width: '100%',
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