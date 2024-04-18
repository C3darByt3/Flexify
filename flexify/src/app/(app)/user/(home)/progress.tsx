import { View, Text } from "react-native";
import React from "react";
import supabaseClient from "@/supabase/supabase";


/*
  This is the progress page. This page will display the user's progress
  based on the workout sessions they have completed. The user's progress
  will be fetched from the database and displayed on this page.
                -justin
*/ 
async function fetchWorkoutSessions() {
  const { data, error } = await supabaseClient
    .from("workout_sessions")
    .select("*")
    .eq("id", "3");
  console.log("user progress for id:  ", data);
  return !data ? null : data;
}
export default function ProgressPage() {
  return (
    <View style={{ justifyContent: "center", alignItems: "center", flex: 1 }}>
      <Text>Justin is working this</Text>

      <Text>Progress Page</Text>
      <Text>Workout Sessions</Text>
      
      
    </View>
  );
}