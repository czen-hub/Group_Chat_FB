import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./firebaseConfig";
import { useTheme } from "./ThemeContext";

export default function CreateGroup({ navigation }) {
  const [groupName, setGroupName] = useState("");
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const handleCreate = async () => {
    console.log("Create Group button clicked...");

    if (groupName.trim().length < 3) {
      alert("Group name must be at least 3 characters.");
      return;
    }

    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        alert("You must be logged in to create a group.");
        return;
      }

      console.log("Fetching admin profile for:", user.uid);

      // 1. Get the user's nickname from their profile
      const userDoc = await getDoc(doc(db, "users", user.uid));
      const userData = userDoc.data();

      if (!userData) {
        console.log(
          "Warning: No user profile found in Firestore. Check your Finish button step.",
        );
      }

      const adminNickname = userData ? userData.nickname : "Anonymous";

      console.log("Creating group document in Firestore...");

      // 2. Create the group in Firestore
      const groupRef = await addDoc(collection(db, "groups"), {
        name: groupName.trim(),
        adminId: user.uid,
        adminNickname: adminNickname,
        members: [user.uid], // Creator is the first member
        createdAt: serverTimestamp(),
      });

      console.log("Group created with ID:", groupRef.id);

      alert("Success! Group Created.");
      navigation.goBack(); // Return to the Hub
    } catch (error) {
      console.error("Group Creation Error:", error);
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.title, { color: theme.primary }]}>CREATE GROUP</Text>

      <Text
        style={{ color: theme.text, marginBottom: 10, alignSelf: "flex-start" }}
      >
        Group Name
      </Text>
      <TextInput
        style={[
          styles.input,
          { backgroundColor: theme.secondary, color: theme.text },
        ]}
        placeholder="e.g. Nepal Gang"
        placeholderTextColor="#888"
        value={groupName}
        onChangeText={setGroupName}
      />

      <Text style={[styles.infoText, { color: "#888" }]}>
        As the creator, you will be the Admin and can approve new members.
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={handleCreate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.buttonText}>CREATE NOW</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{ marginTop: 25 }}
      >
        <Text style={{ color: theme.text, textDecorationLine: "underline" }}>
          Cancel and Go Back
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 40,
    textAlign: "center",
  },
  input: {
    width: "100%",
    height: 55,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 10,
    fontSize: 16,
  },
  infoText: { fontSize: 13, marginBottom: 40, textAlign: "center" },
  button: {
    width: "100%",
    height: 55,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: "#000", fontWeight: "bold", fontSize: 16 },
});
