import React, { useState, useEffect } from 'react';
import { View, Text, Modal, Image, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Calendar, DateObject } from 'react-native-calendars';
import supabaseClient from '@/supabase/supabase';
import { Redirect } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import UserPage from '..';

let workoutname = '';
let workoutID = 0;
const calComponent = () => {
  const [selectedDay, setSelectedDay] = useState<DateObject | null>(null);
  const [workoutSessions, setWorkoutSessions] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [WorkoutName, setWorkoutName] = useState('');

  useEffect(() => {
    const fetchWorkoutSessions = async () => {
      if (selectedDay) {
        const { dateString } = selectedDay;
        const startOfDay = dateString + 'T00:00:00.000Z';
        const endOfDay = dateString + 'T23:59:59.999Z';
        const { data, error } = await supabaseClient
          .from('workout_sessions')
          .select('*')
          .gte('date', startOfDay)
          .lte('date', endOfDay);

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

  //depending on the ID of the workout we will assign different values to the wrokoutname

  const handleDayPress = (day: DateObject) => {
    setSelectedDay(day);
  };


const navigation = useNavigation();

const createWorkoutSession = async () => {
  // navigate to routines page
  navigation.navigate('routines');
};



  return (
    <View style={styles.rootContainer}>
      <View style={styles.homeHeader}>
        <Image
          source={require("../../../../../assets/courage.jpeg")}
          style={{ width: 50, height: 50 }}
        />
        
      </View>
      <View style = {{padding : 30}}>
        <Text style={{ fontWeight: 'bold', fontSize: 18 }}>Click the calendar to see logged exercises!</Text>
      </View >
      <Calendar current="2024-04-01" onDayPress={handleDayPress} />
      <Modal visible={modalVisible} onRequestClose={() => setModalVisible(false)} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity style={styles.modalCloseButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseButtonText}>X</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.scrollView}>
            <View style={styles.modalContent}>
            <View style={{ padding: 20, borderBottomWidth: 1,  }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Sessions for {selectedDay?.dateString}:</Text>
            </View>              
            {workoutSessions.map((session, index) => (
                 
                <View key={index} style={styles.workoutSession}>
                    
                  <Text style={styles.workoutSessionTitle}>Workout #{index + 1}</Text>
                  
                  <Text>Workout Name: {session.workout_plan_id}</Text>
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
        <View style = {{padding : 30}}>
        <Text style={{ color: '#F76E6E' }}>Create Workout Session</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalHeader: {
    position: 'absolute',
    top: 50,
    right: 20,
  },
  modalCloseButton: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 8,
  },
  modalCloseButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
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

export default calComponent;
