import { doc, setDoc } from "firebase/firestore";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./firebaseConfig";
import { useTheme } from "./ThemeContext";

export default function ProfileSetup({ navigation }) {
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const { theme } = useTheme();

  const saveProfile = async () => {
    console.log("Finish button clicked...");

    if (!nickname) {
      alert("Nickname is required!");
      return;
    }

    try {
      const user = auth.currentUser;

      if (!user) {
        alert("User session not found. Please log in again.");
        navigation.replace("Login");
        return;
      }

      console.log("Attempting to save profile for UID:", user.uid);

      // Save user data to Firestore
      await setDoc(doc(db, "users", user.uid), {
        nickname: nickname,
        bio: bio,
        uid: user.uid,
        createdAt: new Date(),
      });

      console.log("Firestore save successful!");

      // Navigate to the Chat Hub
      navigation.navigate("ChatHome");
    } catch (error) {
      console.error("Firestore Error:", error);
      alert("Error saving profile: " + error.message);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.title, { color: theme.primary }]}>
        SET UP PROFILE
      </Text>

      {/* Avatar Placeholder */}
      <View
        style={[
          styles.avatarPlaceholder,
          { backgroundColor: theme.secondary, borderColor: theme.primary },
        ]}
      >
        <Text style={{ color: "#888", textAlign: "center", fontSize: 12 }}>
          Photo Skipped{"\n"}(Demo)
        </Text>
      </View>

      <Text
        style={{ color: theme.text, alignSelf: "flex-start", marginBottom: 5 }}
      >
        Nickname
      </Text>
      <TextInput
        style={[
          styles.input,
          { backgroundColor: theme.secondary, color: theme.text },
        ]}
        placeholder="How should friends see you?"
        placeholderTextColor="#666"
        value={nickname}
        onChangeText={setNickname}
      />

      <Text
        style={{ color: theme.text, alignSelf: "flex-start", marginBottom: 5 }}
      >
        Bio
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.secondary,
            color: theme.text,
            height: 100,
            textAlignVertical: "top",
          },
        ]}
        placeholder="Tell us about yourself..."
        placeholderTextColor="#666"
        multiline
        numberOfLines={4}
        value={bio}
        onChangeText={setBio}
      />

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={saveProfile}
      >
        <Text style={styles.buttonText}>FINISH & START CHATTING</Text>
      </TouchableOpacity>

      <Text style={{ color: "#444", marginTop: 20, fontSize: 10 }}>
        UID: {auth.currentUser?.uid}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 40,
    letterSpacing: 1,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    borderWidth: 2,
  },
  input: {
    width: "100%",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 20,
    height: 50,
    fontSize: 16,
  },
  button: {
    width: "100%",
    height: 55,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    // Add a slight glow effect for neon theme
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  buttonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
});
