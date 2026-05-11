import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "./firebaseConfig";
import { useTheme } from "./ThemeContext";

export default function ChatScreen({ route, navigation }) {
  const { groupId, groupName } = route.params;
  const { theme } = useTheme();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [myNickname, setMyNickname] = useState("User");
  const flatListRef = useRef();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const fetchProfile = async () => {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        setMyNickname(userDoc.data().nickname);
      }
    };
    fetchProfile();

    const q = query(
      collection(db, "groups", groupId, "messages"),
      orderBy("createdAt", "asc"),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgs);
      setTimeout(
        () => flatListRef.current?.scrollToEnd({ animated: true }),
        100,
      );
    });

    return () => unsubscribe();
  }, [groupId]);

  const sendMessage = async () => {
    if (inputText.trim() === "") return;
    const user = auth.currentUser;
    const currentText = inputText;
    setInputText("");
    try {
      await addDoc(collection(db, "groups", groupId, "messages"), {
        text: currentText,
        createdAt: serverTimestamp(),
        senderId: user.uid,
        senderName: myNickname,
      });
    } catch (error) {
      console.error("Error: ", error);
    }
  };

  const renderItem = ({ item }) => {
    const isMe = item.senderId === auth.currentUser.uid;
    return (
      <View
        style={[
          styles.bubble,
          isMe
            ? [styles.myBubble, { backgroundColor: theme.primary }]
            : [styles.theirBubble, { backgroundColor: theme.secondary }],
        ]}
      >
        {!isMe && (
          <Text style={[styles.name, { color: theme.primary }]}>
            {item.senderName}
          </Text>
        )}
        <Text style={{ color: isMe ? "#000" : theme.text, fontSize: 16 }}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      <View style={[styles.header, { borderBottomColor: theme.secondary }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: theme.primary, fontWeight: "bold" }}>
            ← BACK
          </Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.primary }]}>
          {groupName}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 20 }}
      />

      <View style={[styles.inputBox, { borderTopColor: theme.secondary }]}>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: theme.secondary, color: theme.text },
          ]}
          placeholder="Message..."
          placeholderTextColor="#888"
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity
          onPress={sendMessage}
          style={[styles.send, { backgroundColor: theme.primary }]}
        >
          <Text style={{ fontWeight: "bold" }}>SEND</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    paddingTop: 50,
    paddingBottom: 15,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: "bold" },
  bubble: { padding: 12, borderRadius: 15, marginBottom: 8, maxWidth: "80%" },
  myBubble: { alignSelf: "flex-end", borderBottomRightRadius: 2 },
  theirBubble: { alignSelf: "flex-start", borderBottomLeftRadius: 2 },
  name: { fontSize: 10, fontWeight: "bold", marginBottom: 4 },
  inputBox: {
    flexDirection: "row",
    padding: 15,
    borderTopWidth: 1,
    alignItems: "center",
  },
  input: { flex: 1, height: 45, borderRadius: 20, paddingHorizontal: 15 },
  send: {
    marginLeft: 10,
    paddingHorizontal: 20,
    height: 45,
    borderRadius: 20,
    justifyContent: "center",
  },
});
