import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function HomePageLayout() {
  const { user } = useLocalSearchParams();
  console.log("User: ", user);
  return (
    <View>
      <Text>This is a test</Text>
    </View>
  );
}
