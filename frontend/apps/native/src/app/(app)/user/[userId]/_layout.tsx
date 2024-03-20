import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function HomePageLayout() {
  const { userId } = useLocalSearchParams();
  console.log("userId is: ", userId);
  return (
    <View>
      <Text>This is a test</Text>
    </View>
  );
}
