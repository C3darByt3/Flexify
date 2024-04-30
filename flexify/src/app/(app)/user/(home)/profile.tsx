import {Pressable, StyleSheet, Text, TouchableOpacity, View,} from "react-native";
import supabaseClient from "@/supabase/supabase";
import {router} from "expo-router";
import {useAuthStore} from "@/utils/authStore";
import * as ImagePicker from 'expo-image-picker';
import {decode} from 'base64-arraybuffer';
import {useFileStore} from "@/utils/useFileStore";
import {useUserBoundStore} from "@/utils/useUserBoundStore";
import React from "react";

export default function Tab() {
    const setIsSignedIn = useAuthStore((state) => state.updateIsSignedIn);
    const file = useFileStore((state) => state.file);
    const updateFile = useFileStore((state) => state.updateFile);

    const account = useUserBoundStore((state) => state.account);
    const updateAccount = useUserBoundStore((state) => state.updateAccount);
    const handleSignOut = async () => {
        console.log("signing out");
        const {error} = await supabaseClient.auth.signOut();
        setIsSignedIn(false);
        const fetchSession = async () => {
            const res = await supabaseClient.auth.getSession();
            console.log("profile tab>: ", res);
            //console.log(res.data.session);
        };
        await fetchSession();
        router.replace("/");
    };

    const updateProfilePicture = async () => {
        const {data, error} = await supabaseClient
            .from('profiles')
            .update({
                avatar_url: account.avatar_url,
            })
            .eq('id', account.id)
            .select();
        console.log('updated profile picture:', data);
    }

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            quality: 1,

        })

        if (!result.canceled) {
            //console.log(result)
            updateFile(result.assets[0].uri);
            updateAccount({avatar_url: result.assets[0].uri});

            //console.log('updating account:', account.avatar_url);
            //adds file to the supabase bucket
            const {data, error} = await supabaseClient
                .storage.from('avatars')
                .upload(`${result.assets[0].uri}`, decode('base64FileData'), {
                    contentType: 'image'
                });
            await updateProfilePicture();
        } else {
            alert('You did not select any images');
        }
        //gets file path from the bucket

        //console.log(data);
    }

    return (
        <View style={styles.rootContainer}>
            <View style={styles.container}>
                <Text style={{textAlign: "left", width: "100%", fontSize: 16}}>
                    Flexify Premium
                </Text>
                <Text style={{fontWeight: "200"}}>
                    Unlock advanced tracking , backup features{" "}
                </Text>
                <TouchableOpacity style={styles.button}>
                    <Text style={{textAlign: "center", width: "100%", fontSize: 16}}>
                        Unlock Premium
                    </Text>
                </TouchableOpacity>
            </View>
            <View style={styles.container}>
                <Pressable onPress={handleSignOut}>
                    <Text>Sign Out</Text>
                </Pressable>
            </View>

            <View style={styles.container}>
                <Pressable onPress={() => pickImage()}>
                    <Text>Change Profile Image</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    rootContainer: {
        alignItems: "center",
        paddingHorizontal: 26,
        height: "100%",
    },
    container: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        backgroundColor: "white",
        width: "90%",
        padding: 10,
        borderRadius: 10,
        gap: 10,

        marginTop: "10%",
    },
    button: {
        backgroundColor: "#F76E6E",
        borderRadius: 12,
        padding: 10,
        width: "75%",
    },
});
