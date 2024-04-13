import {Image, StyleSheet, Text, View} from "react-native";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import React from "react";

export default function HomePage() {
    console.log("mounting index home page");
    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);

    console.log("account state is: ", account);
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
                    style={{alignItems: "flex-start", flex: 1, paddingHorizontal: 26}}
                >
                    <Text>Welcome Back</Text>
                    <Text style={{fontWeight: "bold", fontSize: 18}}>
                        {account.full_name || "Full Name"}
                    </Text>
                </View>
                <View>
                    <Image
                        source={require("../../../../../assets/notifications-icon.png")}
                    />
                </View>
            </View>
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
