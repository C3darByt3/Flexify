import React from "react";
import { TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import BackArrowSvg from "./BackArrowSvg";

const BackButton = () => {
  const onBackBtnPress = () => {
    router.back();
  };
  return (
    <View style={styles.buttonContainer}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={onBackBtnPress}
      >
        <BackArrowSvg />
      </TouchableOpacity>
    </View>
  );
};

//TODO: Edit CSS later.
const styles = {
  backButton: {
    width: 40,
    height: 40,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "flex-start",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
};

export default BackButton;
