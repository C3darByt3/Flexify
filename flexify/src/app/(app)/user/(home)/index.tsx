import {Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {useWorkoutPlansStore} from "@/utils/useWorkoutPlansStore";
import {Calendar, DateObject} from 'react-native-calendars';
import supabaseClient from "@/supabase/supabase";
import {useFileStore} from "@/utils/useFileStore";
import React, {useEffect, useState} from "react";


export default function HomePage() {
    console.log("mounting index home page");
    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);
    const file = useFileStore((state) => state.file);
    //testing the workout plans store
    const {userWorkoutPlans} = useWorkoutPlansStore();
    const {addUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateUserWorkoutPlan} = useWorkoutPlansStore();
    const {updateExercise} = useWorkoutPlansStore();
    //console.log("user workout plans are: ", userWorkoutPlans);
    console.log("account state is: ", account);


    const [selectedDay, setSelectedDay] = useState<DateObject | null>(null);
    const [workoutSessions, setWorkoutSessions] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [WorkoutName, setWorkoutName] = useState('');

    //TODO: change this to useQuery.
    useEffect(() => {
        const fetchWorkoutSessions = async () => {
            if (selectedDay) {
                const {dateString} = selectedDay;
                const startOfDay = dateString + 'T00:00:00.000Z';
                const endOfDay = dateString + 'T23:59:59.999Z';
                const {data, error} = await supabaseClient
                    .from('routine_sessions')
                    .select('*')
                    .gte('date', startOfDay)
                    .lte('date', endOfDay)
                    .eq('user_id', account.id);

                if (error) {
                    console.error('Error fetching workouts:', error.message);
                } else {
                    console.log('Fetched workout sessions:', data);
                    setWorkoutSessions(data || []);
                    setModalVisible(true);

                }
            }

        };

        fetchWorkoutSessions();
    }, [selectedDay]);

    useEffect(() => {

        const updateAvatarUrl = async () => {
            const {data, error} = await supabaseClient
                .from('profiles')
                .select('avatar_url')
                .eq('id', account.id);
            console.log('avatar from profiles table: ', data);
            if (data) {
                updateAccount({avatar_url: data[0].avatar_url});
            }
        }

        const fetchProfilePicture = async () => {
            await updateAvatarUrl();
            //const {data} = supabaseClient.storage.from('avatars').getPublicUrl(account.avatar_url);
        }
        fetchProfilePicture();
    }, [])

    //depending on the ID of the workout we will assign different values to the wrokoutname

    const handleDayPress = (day: DateObject) => {
        setSelectedDay(day);
    };


    const createWorkoutSession = async () => {
        // navigate to routines page
        //router.push('')
    };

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
                    source={account.avatar_url ? {uri: account.avatar_url} : require("assets/courage.jpeg")} width={24}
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
            <Calendar
                current="2024-04-01"
                onDayPress={handleDayPress}
                theme={{
                    backgroundColor: '#ffffff',
                    calendarBackground: '#ffffff',
                    textSectionTitleColor: '#333333',
                    textSectionTitleDisabledColor: '#333333',
                    selectedDayBackgroundColor: 'black',
                    selectedDayTextColor: '#C0C0C0',
                    todayTextColor: '#F76E6E',
                    dayTextColor: 'black',
                    textDisabledColor: '#c0c0c0',
                    dotColor: '#F76E6E',
                    selectedDotColor: '#716d6d',
                    arrowColor: '#F76E6E',
                    monthTextColor: '#716d6d',
                    indicatorColor: '#716d6d',
                    textDayFontWeight: '300',
                    textMonthFontWeight: 'bold',
                    textDayHeaderFontWeight: '300',
                    textDayFontSize: 16,
                    textMonthFontSize: 16,
                    textDayHeaderFontSize: 16

                }}
                style={{
                    borderRadius: 12
                }}
            />
            <Modal transparent={true} visible={modalVisible} onRequestClose={() => setModalVisible(false)}
                   animationType="slide">
                <View style={styles.modalContainer}>
                    <ScrollView contentContainerStyle={styles.scrollView}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <TouchableOpacity style={styles.modalCloseButton}
                                                  onPress={() => setModalVisible(false)}>
                                    <Text style={styles.modalCloseButtonText}>X</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={{padding: 20, borderBottomWidth: 1,}}>
                                <Text style={{fontSize: 18, fontWeight: 'bold'}}>Sessions
                                    for {selectedDay?.dateString}:</Text>
                            </View>
                            {workoutSessions.map((session, index) => (

                                <View key={index} style={styles.workoutSession}>

                                    <Text style={styles.workoutSessionTitle}>{session.name}</Text>
                                    <Text>Weight: {session.weight} lbs</Text>
                                    <Text>Sets: {session.sets}</Text>
                                    <Text>Reps: {session.reps}</Text>
                                </View>
                            ))}
                        </View>
                    </ScrollView>
                </View>
            </Modal>
            <TouchableOpacity onPress={createWorkoutSession}>
                <View style={styles.rerouteToRoutinesButton}>
                    <Text style={styles.rerouteToRoutinesButtonText}>Create Workout Session</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    rerouteToRoutinesButton: {
        color: '#F76E6E',
        backgroundColor: '#F76E6E',
        padding: 10,
        borderRadius: 10,
        position: 'relative',
        bottom: -50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rerouteToRoutinesButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    rootContainer: {
        alignItems: "center",
        paddingTop: 60,
        paddingHorizontal: 26,
        height: "100%",
        flex: 1
    },
    homeHeader: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        height: '80%',
        position: 'absolute',
        alignSelf: 'center',
        bottom: '10%'
    },
    modalHeader: {
        alignSelf: 'flex-end'
    },
    modalCloseButton: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 8,
    },
    modalCloseButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: 'red'
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
    },
    workoutSession: {
        marginBottom: 20,
    },
    workoutSessionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    scrollView: {
        flexGrow: 1,
        justifyContent: 'center',
    },
});