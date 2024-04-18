import { View, Text, StyleSheet, Image } from "react-native";
import { useAccountStore } from "@/utils/AccountStore";
import React from "react";
//import calendar
import { Calendar } from 'react-native-calendars';

import { Agenda } from 'react-native-calendars';



export default function HomePage() {
  console.log("mounting index home page");
  const user = useAccountStore((state) => state.user);
  const setUser = useAccountStore((state) => state.updateUser);
  console.log("user state is: ", user);
  //console.log(setUser);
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
          source={require("../../../../../assets/courage.jpeg")}
          width={24}
          height={24}
          resizeMethod="resize"
        />
        <View
          style={{ alignItems: "flex-start", flex: 1, paddingHorizontal: 26 }}
        >
          <Text>Welcome Back</Text>
          <Text style={{ fontWeight: "bold", fontSize: 18 }}>
            {user.full_name || "Full Name"}
          </Text>
        </View>
        <View>
          <Image
            source={require("../../../../../assets/notifications-icon.png")}
          />
        </View>

      </View>
      <Calendar current = {'2024-04-18'} />

    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 26,
    height: "100%",
  },
  homeHeader: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
});
