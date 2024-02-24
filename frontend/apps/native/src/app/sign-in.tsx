// SignInPage.tsx

import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ImageBackground } from "react-native";

interface SignInFormData {
  email: string;
  password: string;
}

const SignInPage: React.FC = () => {
  const [formData, setFormData] = useState<SignInFormData>({
    email: "",
    password: "",
  });

  const handleInputChange = (name: keyof SignInFormData, value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = () => {
    // Handle sign-in logic here using formData
    console.log("Sign in with:", formData);

    //auth logic

    //redirect to home page
  };

  return (
    <ImageBackground
      style={styles.background}
      source={require("../../assets/backgroundImage.png")}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Sign In</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={formData.email}
          onChangeText={(text) => handleInputChange("email", text)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={formData.password}
          onChangeText={(text) => handleInputChange("password", text)}
          secureTextEntry
        />
        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
        >
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => console.log("Sign In with Google")}
        >
          <Text style={styles.buttonText}>Sign In with Google</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => console.log("Sign In with Apple")}
        >
          <Text style={styles.buttonText}>Sign In with Apple</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  background: {
    flex: 1,
  },

  title: {
    fontSize: 40,
    alignContent: "flex-start",
    fontFamily: "Poppins",
    fontStyle: "normal",
    marginBottom: 20,
    color: "white",
  },
  input: {
    width: "80%",
    height: 40,
    borderColor: "white",
    borderWidth: 3.5,
    marginBottom: 30,
    padding: 8,
    backgroundColor: "transparent",
    textDecorationColor: "white",
    color: "white",
    borderRadius: 12.5,
  },
  button: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 12.5,
    marginBottom: 30,
    width: "65%",
  },
  buttonText: {
    color: "black",

    fontFamily: "Poppins",
    fontSize: 16,
    textAlign: "center",
  },
});

export default SignInPage;
