import { Alert, View, Text, TextInput, Pressable, StyleSheet} from 'react-native';
import { useState ,useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router ,useLocalSearchParams } from 'expo-router';

interface Note {
  id: string;
  title?: string;
  notes: string;
  category: string;
  dateAdded: string;
  dateUpdated?: string;
  email: string;
}
export default function AddNote() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [category, setCategory] = useState("");
  useEffect(() => {
    const getNote = async () => {
      if (!id) return;
      try {
        const currentUserData = await AsyncStorage.getItem("currentUser");

        if (!currentUserData) {
          router.replace("/login");
          return;
        }
        const currentUser = JSON.parse(currentUserData);
        const savedNotes = await AsyncStorage.getItem("notes");
        const allNotes: Note[] = savedNotes ? JSON.parse(savedNotes) : [];
        const selectedNote = allNotes.find(
          note => note.id === id && note.email === currentUser.email
        );
        if (!selectedNote) {
          Alert.alert("Error", "Note not found.");
          router.replace("/home");
          return;
        }
        setTitle(selectedNote.title || "");
        setNotes(selectedNote.notes);
        setCategory(selectedNote.category);
      } catch (error) {
        Alert.alert("Error", "Could not load the note.");
        console.log(error);
      }
    };
    getNote();
  }, [id]);

  const handleSaveNote = async () => {
    if (!notes.trim() || !category.trim()) {
      Alert.alert("Error", "Please enter your notes and category.");
      return;
    }
    try {
      const currentUserData = await AsyncStorage.getItem("currentUser");
      if (!currentUserData) {
        router.replace("/login");
        return;
      }
      const currentUser = JSON.parse(currentUserData);
      const savedNotes = await AsyncStorage.getItem("notes");
      const allNotes: Note[] = savedNotes ? JSON.parse(savedNotes) : [];
      if (id) {
        const updatedNotes = allNotes.map(note => {
          if (note.id === id && note.email === currentUser.email) {
            return {
              ...note,
              title: title.trim(),
              notes: notes.trim(),
              category: category.trim(),
              dateUpdated: new Date().toISOString(),
            };
          }
          return note;
        });

        await AsyncStorage.setItem("notes", JSON.stringify(updatedNotes));
        Alert.alert("Success", "Note updated successfully.");
      } else {
        const newNote: Note = {
          id: Date.now().toString(),
          title: title.trim(),
          notes: notes.trim(),
          category: category.trim(),
          dateAdded: new Date().toISOString(),
          email: currentUser.email,
        };
        allNotes.push(newNote);
        await AsyncStorage.setItem("notes", JSON.stringify(allNotes));
        Alert.alert("Success", "Note added successfully.");
      }
      router.replace("/home");
    } catch (error) {
      Alert.alert("Error", "Could not save the note.");
      console.log(error);
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {id ? "Edit Note" : "Add Note"}
      </Text>

      <Text style={styles.label}>Title (Optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter title"
        placeholderTextColor="#717171"
        value={title}
        onChangeText={setTitle}/>

      <Text style={styles.label}>Notes</Text>
      <TextInput
        style={styles.description}
        placeholder="Write your notes here"
        placeholderTextColor="#717171"
        multiline
        value={notes}
        onChangeText={setNotes}/>

      <Text style={styles.label}>Category</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter category"
        placeholderTextColor="#717171"
        value={category}
        onChangeText={setCategory}/>

      <Pressable style={styles.saveButton} onPress={handleSaveNote}>
        <Text style={styles.buttonText}>
          {id ? "Save Changes" : "Add Note"}
        </Text>
      </Pressable>
      <Pressable
        style={styles.cancelButton}
        onPress={() => router.replace("/home")}
      >
        <Text style={styles.buttonText}>Cancel</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#010709",
    padding: 20,
    justifyContent: "center",
  },
  heading: {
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
    padding: 14,
    borderRadius: 8,
    marginBottom: 20,
  },
  description: {
    backgroundColor: "#121c24",
    color: "#ffffff",
    padding: 14,
    borderRadius: 8,
    height: 130,
    textAlignVertical: "top",
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: "#306A68",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButton: {
    backgroundColor: "#555555",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
});