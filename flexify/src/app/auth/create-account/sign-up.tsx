import {Link, router, Stack} from "expo-router";
import React, {useState} from "react";
import {Alert, AppState, StyleSheet, Text, TextInput, View,} from "react-native";
import LoadingIndicator from "@/components/LoadingIndicator";

import supabaseClient from "@/supabase/supabase";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import {TouchableOpacity} from "react-native-gesture-handler";
//Supabase will refresh the session automatically if the app is in the 'foreground'.
AppState.addEventListener("change", (state) => {
    if (state === "active") {
        supabaseClient.auth.startAutoRefresh();
    } else {
        supabaseClient.auth.stopAutoRefresh();
    }
});

//moving component to components folder after implementing
const AccountInput = ({
                          input,
                          passwordInput,
                          updatePasswordInput,
                      }: {
    input: string;
    passwordInput?: string;
    updatePasswordInput?: any;
}) => {
    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);

    const handleInputChange = (text: string) => {
        updateAccount({
            [input]: text,
        });
    };

    return (
        <View style={{alignItems: "center"}}>
            <View style={styles.inputWrapper}>
                <Text style={{marginLeft: 12, color: "black"}}>{input}</Text>
                <TextInput
                    style={styles.inputText}
                    value={account[input]}
                    onChangeText={handleInputChange}

                    placeholder={
                        input === "name"
                            ? "John Doe"
                            : input === "email"
                                ? "johndoe@mail.com"
                                : "password"
                    }
                    autoCapitalize="none"
                    secureTextEntry={input === "password"}
                />
            </View>
            {input === "password" && (
                <>
                    <View style={styles.inputWrapper}>
                        <Text style={{marginLeft: 12, color: "black"}}>
                            Confirm Password
                        </Text>
                        <TextInput
                            style={styles.inputText}
                            value={passwordInput}
                            onChangeText={(text) => updatePasswordInput(text)}
                            placeholder="confirm password"
                            autoCapitalize="none"
                            secureTextEntry
                            passwordRules="required: lower; required: upper; required: digit; required: [-]; minlength: 8;"
                        />
                    </View>
                </>
            )}
        </View>
    );
};

//Page to sign up
export default function SignUp() {
    const [loading, setLoading] = useState(false);

    //using account store global state
    const account = useUserBoundStore((state) => state.account);


    const [currPassword, setCurrPassword] = useState("");

    //function to check if password is valid
    const isPasswordValid = () => {
        if (account.password === currPassword) {
            return true;
        }
        return false;
    };

    //function to proceed to next page
    const proceedToNextPage = () => {
        if (!isPasswordValid()) {
            Alert.alert("Passwords must match");
            setLoading(false);
            return;
        }
        if (account.password.length === 0 || currPassword.length === 0) {
            Alert.alert("Password cannot be empty");
            setLoading(false);
            console.log("sign up page: not loading");
            return;
        }
        router.push("/auth/create-account/account-setup");
    };

    if (loading) return <LoadingIndicator/>;

    return (
        <View style={styles.rootContainer}>
            <Stack.Screen
                options={{
                    title: "Sign up",
                    headerTitle: "Email Sign Up",
                }}
            />
            <View style={styles.header}>
                <Text numberOfLines={2} style={styles.headerText}>
                    Sign Up
                </Text>
            </View>
            <AccountInput input="name"/>
            <AccountInput input="email"/>
            <AccountInput
                input="password"
                passwordInput={currPassword}
                updatePasswordInput={setCurrPassword}
            />
            <Text style={{color: "black", alignSelf: "center"}}>
                Already signed up?{" "}
                <Link style={{color: "green"}} href="/auth/sign-in">
                    Sign In
                </Link>
            </Text>
            {/*"adding terms and conditions later"*/}
            <TouchableOpacity style={styles.signUpBtn} onPress={proceedToNextPage}>
                <Text style={{fontSize: 14}}>Next</Text>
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
        color: "#FF5A5F",
        fontSize: 40,
        fontWeight: "800",
        textAlign: "center",
        flexWrap: "wrap",
    },
    inputWrapper: {
        width: "80%",
        marginVertical: 3,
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
