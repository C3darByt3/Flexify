import React, { useState } from "react";
import { useEffect } from "react";
import { Picker } from "@react-native-picker/picker";
import { Modal, TextInput, View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useAccountStore } from "../../../../utils/AccountStore";
import { v4 as uuid} from 'uuid';
import supabaseClient from "@/supabase/supabase";

export default function WorkoutRoutinesPage() {
  console.log("mounting workout routines page");

  let sessionid=0;
  let workoutID = 0;
  let recentset = 0;
  let recentreps = 0;
  let recentweight = 0;
  let recentworkoutname = 0;
  const [state, setState] = useState([]);
  const user = useAccountStore((state) => state.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [workout, setWorkout] = useState('squat');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [workoutImage, setWorkoutImage] = useState(require("../../../../../assets/courage.jpeg")); // Default image
  const [recentWorkout, setRecentWorkout] = useState();

  const handleAddWorkout = () => {
    setModalVisible(true);
  };


  //randomize session ID
  sessionid = Math.floor(Math.random() * 1000);

 
  const handleCloseModal = async () => {
    // Save the workout, sets, and reps to your data store here:
    console.log('Exercise:', workout, '  # of sets:', sets, '  #of reps:', reps, '  weight:', weight);
  
    //if squat, workout_plan_id = 2, deadlift = 1, bench = 3
    switch (workout) {
      case 'squat':
        workoutID = 2;
        break;
      case 'bench':
        workoutID = 3;
        break;
      case 'deadlift':
        workoutID = 1;
        break;
      default:
        workoutID = 0;
    }
    // Insert workout data into Supabase 
    const { data, error } = await supabaseClient.from('workout_sessions').insert([
      { id: sessionid, user_id: user.id, workout_plan_id: workoutID, sets: sets, reps: reps, weight: weight }
    ]);
  
    if (error) {
      console.error('Error inserting workout: ', error.message);
    } else {
      console.log('Workout inserted successfully.');
    }
  
    setModalVisible(false);
  };

  // Function to update workout image based on selected workout
  const updateWorkoutImage = (workout) => {
    switch (workout) {
      case 'squat':
        setWorkoutImage(require("../../../../../assets/squat.png"));
        break;
      case 'bench':
        setWorkoutImage(require("../../../../../assets/bench.jpg"));
        break;
      case 'deadlift':
        setWorkoutImage(require("../../../../../assets/deadlift.webp"));
        break;
      default:
        setWorkoutImage(require("../../../../../assets/courage.jpeg")); // Default image
    }
  };

  // Update workout image when workout changes
  useState(() => {
    updateWorkoutImage(workout);
  }, [workout]);

  const [recentSet, setRecentSet] = useState(0);
  const [recentReps, setRecentReps] = useState(0);
  const [recentWeight, setRecentWeight] = useState(0);
  const [workoutid, setWorkoutPlanId] = useState(0); // [1, 2, 3
  const [recentWorkoutName, setRecentWorkoutName] = useState('');
  
  useEffect(() => {
    const fetchWorkouts = async () => {
      //find the most recent workout time and date
      const { data: workoutData, error: workoutError } = await supabaseClient.from('workout_sessions').select('created_at').order('created_at', {ascending: false}).limit(1);


      const { data: setData, error: setError } = await supabaseClient.from('workout_sessions').select('sets, reps, weight, workout_plan_id').eq('created_at', workoutData);      
      //set recent workout data
      if (setData && setData.length > 0) {
        setRecentSet(setData[0].sets);
        setRecentReps(setData[0].reps);
        setRecentWeight(setData[0].weight);
        setWorkoutPlanId(setData[0].workout_plan_id);
      
        if (setData[0].workout_plan_id !== undefined) {
          const { data: workoutPlanData, error: workoutPlanError } = await supabaseClient.from('workout_plans').select('name').eq('id', workoutid);
      
          if (workoutPlanError) {
            console.error('Error fetching workout plan:', workoutPlanError.message);
            return;
          }
      
          if (workoutPlanData && workoutPlanData.length > 0) {
            setRecentWorkoutName(workoutPlanData[0].name);
          }
        }
      }
    };
  
    fetchWorkouts();
  }, []);


  return (
    <View style={styles.rootContainer}>
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalContainer}>
          <Image
            style={styles.workoutImage}
            source={workoutImage}
          />


          <Text style={styles.modalTitle}> Add Workout</Text>
          <View style={styles.modalContent}>
            <Picker
              selectedValue={workout}
              style={styles.modalInput}
              onValueChange={(itemValue) => {
                setWorkout(itemValue);
                updateWorkoutImage(itemValue); // Update workout image when workout changes
              }}
            >
              <Picker.Item label="Squat" value="squat" />
              <Picker.Item label="Bench" value="bench" />
              <Picker.Item label="Deadlift" value="deadlift" />
            </Picker>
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
            <TouchableOpacity style={styles.modalButton} onPress={handleCloseModal}>
              <Text style={styles.modalButtonText}>Submit</Text>
            </TouchableOpacity>
          </View>
          
        </View>
      </Modal>
      <View style={styles.header}>
        <Image
          style={styles.profileImage}
          source={require("../../../../../assets/courage.jpeg")}
        />
        <View style={styles.userInfo}>
          <Text>Welcome Back</Text>
          <Text style={styles.fullName}>{user.full_name || "Full Name"}</Text>
        </View>
        <TouchableOpacity style={styles.notificationIcon}>
          <Image
            source={require("../../../../../assets/notifications-icon.png")}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.content}>

        <Text>Most Recent Workout:</Text>
        <Text>Workout: {recentworkoutname}</Text>
        <Text># of Reps: {recentreps}</Text>
        <Text>amount of weight: {recentweight}</Text>
        <Text># of sets: {recentset}</Text>

      </View>
      <View style={styles.content}>
        <TouchableOpacity style={styles.logWorkoutButton} onPress={handleAddWorkout}>
          <Text style={styles.logWorkoutButtonText}>Add Workout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 0,
  },
  
  header: {},
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logWorkoutButton: {
    color: '#F76E6E',
    backgroundColor: '#F76E6E',
    padding: 10,
    borderRadius: 10,
    position: 'relative',
    bottom: -50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logWorkoutButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    color: 'white',
    fontWeight: 'bold',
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
    fontSize: 16,
  },
  notificationIcon: {
    position: 'absolute',
    right: 10,
  },
  workoutImage: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
});
