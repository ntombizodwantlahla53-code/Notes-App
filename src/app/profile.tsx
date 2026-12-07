import { useState, useCallback } from "react";
import {View,Text,TextInput,Pressable,StyleSheet,Alert,ScrollView,} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";

interface User {
  username: string;
  email: string;
  password: string;
}
interface Note {
  id: string;
  title?: string;
  notes: string;
  category: string;
  dateAdded: string;
  dateUpdated?: string;
  email: string;
}
export default function Profile() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const loadProfile = async () => {
    try {
      const savedUser = await AsyncStorage.getItem("currentUser");

      if (!savedUser) {
        router.replace("/login");
        return;
      }
      const currentUser = JSON.parse(savedUser);

      setUsername(currentUser.username);
      setEmail(currentUser.email);
    } catch (error) {
      Alert.alert("Error", "Could not load your profile.");
    }
  };
  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleUpdate = async () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }
    try {
      const savedUser = await AsyncStorage.getItem("currentUser");
      const savedUsers = await AsyncStorage.getItem("users");

      if (!savedUser || !savedUsers) {
        Alert.alert("Error", "User information could not be found.");
        return;
      }
      const currentUser = JSON.parse(savedUser);
      const users: User[] = JSON.parse(savedUsers);
      const newEmail = email.trim().toLowerCase();
      const existingUser = users.find(
        user =>
          user.email.toLowerCase() === newEmail &&
          user.email.toLowerCase() !== currentUser.email.toLowerCase()
      );
      if (existingUser) {
        Alert.alert("Error", "This email is already being used.");
        return;
      }
      const updatedUsers = users.map(user => {
        if (user.email.toLowerCase() === currentUser.email.toLowerCase()) {
          return {
            ...user,
            username: username.trim(),
            email: newEmail,
          };
        }
        return user;
      });
      const updatedCurrentUser = {
        username: username.trim(),
        email: newEmail,
      };
      await AsyncStorage.setItem("users", JSON.stringify(updatedUsers));
      await AsyncStorage.setItem(
        "currentUser",
        JSON.stringify(updatedCurrentUser)
      );
      const savedNotes = await AsyncStorage.getItem("notes");
      const notes: Note[] = savedNotes ? JSON.parse(savedNotes) : [];
      const updatedNotes = notes.map(note => {
        if (
          note.email.toLowerCase() === currentUser.email.toLowerCase()
        ) {
          return {
            ...note,
            email: newEmail,
          };
        }
        return note;
      });
      await AsyncStorage.setItem("notes", JSON.stringify(updatedNotes));

      Alert.alert("Success", "Your profile has been updated.");
    } catch (error) {
      Alert.alert("Error", "Could not update your profile.");
      console.log(error);
    }
  };
  const handleLogout = async () => {
    await AsyncStorage.removeItem("currentUser");
    router.replace("/");
  };
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.label}>Username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Enter your username"/>

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"/>

        <Text style={styles.label}>Password</Text>
        <Text style={styles.passwordText}>
          Your password cannot be changed on this page.
        </Text>

        <Pressable style={styles.button} onPress={handleUpdate}>
          <Text style={styles.buttonText}>Update Profile</Text>
        </Pressable>

        <Pressable
          style={styles.backButton}
          onPress={() => router.replace("/home")}>
          <Text style={styles.buttonText}>Back to Notes</Text>
        </Pressable>

        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010709",
  },
  content: {
    padding: 20,
    paddingTop: 50,
  },
  title: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 25,
  },
  label: {
    color: "#ffffff",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#121c24",
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "#306A68",
    padding: 13,
    borderRadius: 8,
    marginBottom: 20,
  },
  passwordText: {
    color: "#BDBDDB",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#306A68",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  backButton: {
    backgroundColor: "#455A64",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  logoutButton: {
    backgroundColor: "#8B3030",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});