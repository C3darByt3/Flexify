import React, {useState} from "react";
import {router, Stack} from "expo-router";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import supabaseClient from "@/supabase/supabase";
import {Alert, StyleSheet, Text, TextInput, TouchableOpacity, View,} from "react-native";

export default function WorkoutSetupPage() {
    console.log("Workout setup page");

    //states to mange the input fields
    const [age, setAge] = useState("");
    const [height, setHeight] = useState("");
    const [weight, setWeight] = useState("");
    const [loading, setLoading] = useState(false);

    //fetching user data from the global store
    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);

    //sign up with email function
    const signUpWithEmail = async () => {
        setLoading(true);
        console.log("sign up page: loading");

        //complete sign up with email
        const {data, error} = await supabaseClient.auth.signUp({
            email: account.email,
            password: account.password,
            options: {
                data: {
                    full_name: account.name,
                    age: Number(age),
                    height: Number(height),
                    weight: Number(weight),
                },
            },
        });

        //if error, display error message
        if (error) Alert.alert(error.message);

        //if no session, display message to check email for verification link
        //if (!data) Alert.alert("Check email for verification link, jit");

        console.log("workout set up page> ", data);
        setLoading(false);
        console.log("workout set up page: not loading");
        //if login is valid, redirecting to home page
        //Alert.alert("Make sure to check your email for a verification link");
        if (data.user) {
            router.push("/");
        }
    };

    return (
        <View style={styles.rootContainer}>
            <Stack.Screen
                options={{
                    title: "Workout Setup",
                }}
            />
            <View style={styles.header}>
                <Text style={styles.headerText}>Additional </Text>
                <Text style={styles.headerTextSpecial}>Information</Text>
            </View>
            <Text
                style={{
                    alignSelf: "center",
                    textAlign: "center",
                    paddingVertical: "6%",
                    fontSize: 13,
                }}
            >
                We need to gather a little bit more information before we proceed, this
                information will be used to tailor your workout experience.
            </Text>
            <View style={{justifyContent: "center", alignItems: "center"}}>
                <View style={styles.inputWrapper}>
                    <Text style={{marginLeft: 12, color: "black"}}>Age</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Age"
                        value={age}
                        onChangeText={(text) => setAge(text)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </View>
                <View style={styles.inputWrapper}>
                    <Text style={{marginLeft: 12, color: "black"}}>Height</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Height"
                        value={height}
                        onChangeText={(text) => setHeight(text)}
                        secureTextEntry
                    />
                </View>
                <View style={styles.inputWrapper}>
                    <Text style={{marginLeft: 12, color: "black"}}>Weight</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Weight"
                        value={weight}
                        onChangeText={(text) => setWeight(text)}
                        secureTextEntry
                    />
                </View>
            </View>
            <TouchableOpacity style={styles.signUpBtn} onPress={signUpWithEmail}>
                <Text style={{fontSize: 14}}>Complete Sign Up</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        display: "flex",
        flexDirection: "column",
        paddingHorizontal: 28,
        paddingVertical: 20,
        height: "100%",
        width: "100%",
        backgroundColor: "#f5f5f5",
    },
    header: {
        width: "100%",
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        marginTop: 20,
        marginBottom: 30,
    },
    headerText: {
        color: "black",
        fontSize: 36,
        fontWeight: "800",
        textAlign: "center",
        flexWrap: "wrap",
    },
    headerTextSpecial: {
        fontSize: 36,
        fontWeight: "700",
        color: "#FF5A5F",
    },
    inputWrapper: {
        width: "80%",
        marginVertical: 3,
    },
    input: {
        color: "black",
        height: 40,
        margin: 12,
        padding: 10,
        backgroundColor: "white",
        borderRadius: 6,
        borderColor: "black",
        borderWidth: 1,
    },
    inputText: {
        color: "black",
        height: 40,
        margin: 12,
        padding: 10,
        backgroundColor: "white",
        borderRadius: 6,
        borderColor: "black",
        borderWidth: 1,
    },
    signUpBtn: {
        display: "flex",
        width: 235,
        height: 55,
        marginTop: "15%",
        padding: 10,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 16,
        backgroundColor: "#F76E6E",
        alignSelf: "center",
        flex: 0,
    },
});
