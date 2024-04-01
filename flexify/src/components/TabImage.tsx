import React from "react";
import { Image } from "react-native";
const TabImageComponent = ({ imgSource }) => {
  return <Image source={require(imgSource)} />;
};

export default TabImageComponent;
