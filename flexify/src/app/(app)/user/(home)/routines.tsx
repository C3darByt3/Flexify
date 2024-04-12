import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  FlatList,
} from "react-native";
import React from "react";

export default function RoutinesPage() {
  return (
    <View style={styles.rootContainer}>
      <View style={styles.headerBar}>
        <Pressable>
          <Text style={{ color: "#F76E6E" }}>Edit</Text>
        </Pressable>
        <Text style={styles.headerText}>Routines</Text>
        <Pressable>
          <Image
            source={require("../../../../../assets/AddRoutines.png")}
            height={24}
            width={24}
          />
        </Pressable>
      </View>
      <FlatList
        data={[]}
        renderItem={({ item }) => {
          return (
            <Pressable>
              <Text>{item}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flexDirection: "column",
    alignItems: "center",
    marginTop: 60,
    marginHorizontal: 26,
  },
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  headerText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
