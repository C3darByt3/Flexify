import { StyleSheet, Text, View, Pressable } from "react-native";
import { ImageBackground, Image } from "expo-image";
import React, { useEffect } from "react";

//creating root page, WIP
export default function Page() {}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 26,
    paddingTop: 50,
  },
  container: {
    flex: 1,
    alignItems: "center",
    gap: 20,
  },
  main: {
    flex: 1,
    alignItems: "center",
  },
  image: {
    width: 200,
    height: 200,
  },
  buttonWrapper: {
    marginTop: 50,
  },
  buttonContainer: {
    paddingHorizontal: 25,
    paddingVertical: 10,
    backgroundColor: "white",
    margin: 30,
    borderRadius: 12,
    text: "black",
  },
});
