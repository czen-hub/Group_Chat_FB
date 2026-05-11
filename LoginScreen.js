import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth } from "./firebaseConfig";
import { useTheme } from "./ThemeContext";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const handleLogin = () => {
    if (!email || !password) {
      alert("Please fill in all fields");
      return;
    }
    setLoading(true);
    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        setLoading(false);
        navigation.replace("ChatHome");
      })
      .catch((error) => {
        setLoading(false);
        alert("Login Error: " + error.message);
      });
  };

  const handleSignUp = () => {
    console.log("Sign Up button pressed...");
    if (!email || !password) {
      alert("Please enter both email and password");
      return;
    }
    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        console.log("Account created:", userCredential.user.uid);
        setLoading(false);
        navigation.navigate("ProfileSetup");
      })
      .catch((error) => {
        setLoading(false);
        console.error("Signup Error:", error.code);
        alert("Signup Error: " + error.message);
      });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <Text style={[styles.title, { color: theme.primary }]}>DEAD-CHAT</Text>

      <View style={{ width: "100%" }}>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.secondary, color: theme.text },
          ]}
          placeholder="Email"
          placeholderTextColor="#888"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.secondary, color: theme.text },
          ]}
          placeholder="Password (min 6 chars)"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={theme.primary}
          style={{ marginTop: 20 }}
        />
      ) : (
        <View style={{ width: "100%", marginTop: 20 }}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }]}
            onPress={handleLogin}
          >
            <Text style={styles.buttonText}>LOGIN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: "transparent",
                borderWidth: 2,
                borderColor: theme.primary,
                marginTop: 15,
              },
            ]}
            onPress={handleSignUp}
          >
            <Text style={[styles.buttonText, { color: theme.primary }]}>
              CREATE ACCOUNT
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 40,
    fontWeight: "bold",
    marginBottom: 50,
    letterSpacing: 4,
  },
  input: {
    width: "100%",
    height: 55,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    width: "100%",
    height: 55,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontWeight: "bold", fontSize: 16 },
});
