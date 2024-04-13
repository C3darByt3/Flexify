import {router, Stack} from "expo-router";
import {Image, StyleSheet, Text, TouchableOpacity, View,} from "react-native";
import React from "react";

export default function Page() {
    console.log("Create account page");
    const handleSignUp = () => {
        console.log("Sign up");
        router.push("/auth/create-account/sign-up");
    };
    return (
        <View style={styles.rootContainer}>
            <Stack.Screen
                options={{
                    title: "Create Account",
                    headerTitle: "Create Account",
                }}
            />
            <TouchableOpacity style={{paddingTop: 18, alignSelf: "flex-end"}}>
                <Text style={{color: "#F76E6E"}}>Skip</Text>
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
                <Text style={styles.headerText}>Welcome to </Text>
                <Text style={styles.headerTextSpecial}>Flexify</Text>
            </View>
            <Text
                style={{
                    alignSelf: "center",
                    flex: 0,
                    paddingVertical: 10,
                    marginVertical: "10%",
                }}
            >
                Your data will be kept in our robust servers.
            </Text>
            <View
                style={{
                    flex: 0,
                    alignItems: "center",
                    justifyContent: "space-evenly",
                    paddingBottom: 20,
                    gap: 20,
                }}
            >
                <TouchableOpacity style={styles.buttonWrapper} onPress={handleSignUp}>
                    <Image
                        source={require("../../../../assets/ic_baseline-email.png")}
                        height={24}
                        width={24}
                    />
                    <Text style={styles.buttonText}>Sign up with email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.appleButtonWrapper}>
                    <Image source={require("../../../../assets/bi_apple.png")}/>
                    <Text style={styles.providerButtonText}>Continue With Apple</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.googleButtonWrapper}>
                    <Image source={require("../../../../assets/devicon_google.png")}/>
                    <Text style={styles.providerButtonText}>Continue With Google</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        display: "flex",
        flexDirection: "column",
        paddingHorizontal: 28,
        height: "100%",
        width: "100%",
        backgroundColor: "white",
    },
    headerTextContainer: {
        paddingVertical: 34,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",

        flex: 0,
    },
    headerText: {
        fontSize: 40,
        fontWeight: "800",
    },
    headerTextSpecial: {
        fontSize: 40,
        fontWeight: "700",
        color: "#FF5A5F",
    },
    buttonWrapper: {
        display: "flex",
        width: 235,
        height: 45,
        padding: 10,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 16,
        backgroundColor: "#F76E6E",

        flex: 0,
        gap: 10,
    },
    buttonText: {
        color: "#000",
        textAlign: "center",
    },
    appleButtonWrapper: {
        display: "flex",
        width: 235,
        height: 45,
        padding: 10,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 16,
        backgroundColor: "black",

        flex: 0,
        gap: 10,
    },
    googleButtonWrapper: {
        display: "flex",
        width: 235,
        height: 45,
        padding: 10,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 16,
        backgroundColor: "#39ACFF",

        flex: 0,
        gap: 10,
    },
    providerButtonText: {
        color: "white",
        textAlign: "center",
    },
});
