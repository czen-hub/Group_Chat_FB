import { signOut } from "firebase/auth";
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context"; // Optimized for Mobile
import { auth, db } from "./firebaseConfig";
import { themes, useTheme } from "./ThemeContext";

export default function ChatHome({ navigation }) {
  const { theme, setTheme } = useTheme();
  const [groups, setGroups] = useState([]);
  const [requests, setRequests] = useState([]);
  const [joinGroupName, setJoinGroupName] = useState("");
  const [myNickname, setMyNickname] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // 1. Get My Nickname from Firestore Profile
    getDoc(doc(db, "users", user.uid)).then((s) =>
      setMyNickname(s.data()?.nickname || "User"),
    );

    // 2. Listen for Groups where I am a member
    const qGroups = query(
      collection(db, "groups"),
      where("members", "array-contains", user.uid),
    );
    const unsubGroups = onSnapshot(qGroups, (snapshot) => {
      setGroups(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    // 3. Listen for Join Requests (Only visible to Admins)
    const qReqs = query(
      collection(db, "joinRequests"),
      where("adminId", "==", user.uid),
    );
    const unsubReqs = onSnapshot(qReqs, (snapshot) => {
      setRequests(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubGroups();
      unsubReqs();
    };
  }, []);

  const handleLogout = () => {
    signOut(auth).then(() => navigation.replace("Login"));
  };

  const approveUser = async (req) => {
    try {
      await updateDoc(doc(db, "groups", req.groupId), {
        members: arrayUnion(req.userId),
      });
      await deleteDoc(doc(db, "joinRequests", req.id));
      alert("User Approved!");
    } catch (e) {
      alert(e.message);
    }
  };

  const handleJoinRequest = async () => {
    if (!joinGroupName.trim()) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "groups"),
        where("name", "==", joinGroupName.trim()),
      );
      const snap = await getDocs(q);

      if (snap.empty) {
        alert("Group not found! Make sure the name is exactly correct.");
        setLoading(false);
        return;
      }

      const groupDoc = snap.docs[0];
      const groupData = groupDoc.data();

      if (groupData.members.includes(auth.currentUser.uid)) {
        alert("You are already in this group!");
        setLoading(false);
        return;
      }

      await addDoc(collection(db, "joinRequests"), {
        groupId: groupDoc.id,
        groupName: groupData.name,
        adminId: groupData.adminId,
        userId: auth.currentUser.uid,
        userNickname: myNickname,
      });

      alert("Request sent! The Admin must approve you.");
      setJoinGroupName("");
    } catch (e) {
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.primary }]}>
            DEAD-CHAT
          </Text>
          <Text style={{ color: "#888", fontSize: 12 }}>
            Logged in as: {myNickname}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Text style={{ color: "#FF4444", fontWeight: "bold" }}>LOGOUT</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* THEME PICKER */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Choose Theme
        </Text>
        <View style={styles.themeRow}>
          {Object.values(themes).map((t) => (
            <TouchableOpacity
              key={t.name}
              onPress={() => setTheme(t)}
              style={[styles.themeBtn, { backgroundColor: t.primary }]}
            >
              <Text style={styles.themeBtnText}>{t.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ADMIN: PENDING REQUESTS */}
        {requests.length > 0 && (
          <View style={[styles.adminCard, { borderColor: theme.primary }]}>
            <Text
              style={{
                color: theme.primary,
                fontWeight: "bold",
                marginBottom: 10,
              }}
            >
              PENDING APPROVALS
            </Text>
            {requests.map((req) => (
              <View key={req.id} style={styles.reqRow}>
                <Text style={{ color: "#FFF", flex: 1 }}>
                  {req.userNickname} → {req.groupName}
                </Text>
                <TouchableOpacity
                  onPress={() => approveUser(req)}
                  style={[
                    styles.approveBtn,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                    APPROVE
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* JOIN GROUP INPUT */}
        <View
          style={[styles.joinContainer, { backgroundColor: theme.secondary }]}
        >
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Search Group Name..."
            placeholderTextColor="#666"
            value={joinGroupName}
            onChangeText={setJoinGroupName}
          />
          <TouchableOpacity onPress={handleJoinRequest} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <Text
                style={{
                  color: theme.primary,
                  fontWeight: "bold",
                  paddingHorizontal: 10,
                }}
              >
                JOIN
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* LIST OF GROUPS */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Your Groups
        </Text>
        {groups.length === 0 && (
          <Text style={{ color: "#555", textAlign: "center", marginTop: 20 }}>
            You haven't joined any groups yet.
          </Text>
        )}
        {groups.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.groupCard, { backgroundColor: theme.secondary }]}
            onPress={() =>
              navigation.navigate("ChatScreen", {
                groupId: item.id,
                groupName: item.name,
              })
            }
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{ color: theme.text, fontWeight: "bold", fontSize: 18 }}
              >
                {item.name}
              </Text>
              <Text style={{ color: "#888", fontSize: 12 }}>
                Admin: {item.adminNickname}
              </Text>
            </View>
            <Text style={{ color: theme.primary, fontWeight: "bold" }}>
              OPEN →
            </Text>
          </TouchableOpacity>
        ))}

        {/* CREATE GROUP BUTTON */}
        <TouchableOpacity
          style={[styles.createBtn, { backgroundColor: theme.primary }]}
          onPress={() => navigation.navigate("CreateGroup")}
        >
          <Text style={styles.createBtnText}>+ CREATE NEW GROUP</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
  },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: -1 },
  logoutBtn: { padding: 5 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 10,
  },
  themeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  themeBtn: {
    paddingVertical: 10,
    borderRadius: 10,
    width: "31%",
    alignItems: "center",
  },
  themeBtnText: { fontSize: 11, fontWeight: "bold", color: "#000" },
  adminCard: {
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    marginBottom: 25,
  },
  reqRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 0.5,
    borderTopColor: "#333",
  },
  approveBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  joinContainer: {
    flexDirection: "row",
    borderRadius: 15,
    paddingHorizontal: 15,
    alignItems: "center",
    marginBottom: 30,
    height: 50,
  },
  input: { flex: 1, fontSize: 16 },
  groupCard: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  createBtn: {
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginTop: 20,
  },
  createBtnText: { color: "#000", fontWeight: "bold", fontSize: 16 },
});
