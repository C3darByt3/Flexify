import React, { useState } from "react";
import { Picker } from "@react-native-picker/picker";
import { Modal, TextInput, View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useAccountStore } from "../../../../utils/AccountStore";

export default function WorkoutRoutinesPage() {
  console.log("mounting workout routines page");

  const user = useAccountStore((state) => state.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [workout, setWorkout] = useState('squat');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [workoutImage, setWorkoutImage] = useState(require("../../../../../assets/courage.jpeg")); // Default image
  const [description, setDescription] = useState('');

  const handleAddWorkout = () => {
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    // Save the workout, sets, and reps to your data store here:
    console.log('Exercise:', workout, '  # of sets:', sets, '  #of reps:', reps, '  weight:', weight);
    setModalVisible(false);
  };

  // Function to update workout image based on selected workout
  const updateWorkoutImage = (workout) => {
    switch (workout) {
      case 'squat':
        setWorkoutImage(require("../../../../../assets/squat.png"));
        setDescription('Compound exercise that works the muscles in your lower body, including your quadriceps, hamstrings, glutes, and calves. It also works the muscles in your core and upper body.');
        //add a description of the workout:

        break;
      case 'bench':
        setWorkoutImage(require("../../../../../assets/bench.jpg"));
        setDescription('Compound exercise that works the muscles in your upper body, including your chest, shoulders, and triceps. It also works the muscles in your core and upper body.');
        break;
      case 'deadlift':
        setWorkoutImage(require("../../../../../assets/deadlift.webp"));
        setDescription('Compound exercise that works the muscles in your lower body, including your hamstrings, glutes, and calves. It also works the muscles in your core and upper body.');
        break;
      default:
        setWorkoutImage(require("../../../../../assets/courage.jpeg")); // Default image
    }
  };

  // Update workout image when workout changes
  useState(() => {
    updateWorkoutImage(workout);
  }, [workout]);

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
