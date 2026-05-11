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
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { auth, db } from "./firebaseConfig";
import { themes, useTheme } from "./ThemeContext";

export default function ChatHome({ navigation }) {
  const { theme, setTheme } = useTheme();
  const [groups, setGroups] = useState([]);
  const [requests, setRequests] = useState([]);
  const [joinGroupName, setJoinGroupName] = useState("");
  const [myNickname, setMyNickname] = useState("");

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // 1. Get My Nickname for Join Requests
    getDoc(doc(db, "users", user.uid)).then((s) =>
      setMyNickname(s.data()?.nickname || "User"),
    );

    // 2. Listen for Groups I am a member of
    const qGroups = query(
      collection(db, "groups"),
      where("members", "array-contains", user.uid),
    );
    const unsubGroups = onSnapshot(qGroups, (snapshot) => {
      setGroups(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    // 3. Listen for Pending Join Requests (Only if I am an Admin)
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

  // ADMIN LOGIC: Approve a user to join the group
  const approveUser = async (req) => {
    try {
      // Add user to the group members array
      await updateDoc(doc(db, "groups", req.groupId), {
        members: arrayUnion(req.userId),
      });
      // Delete the request document
      await deleteDoc(doc(db, "joinRequests", req.id));
      alert("User Approved!");
    } catch (e) {
      alert(e.message);
    }
  };

  // USER LOGIC: Request to join a group by name
  const handleJoinRequest = async () => {
    if (!joinGroupName) return;
    try {
      const q = query(
        collection(db, "groups"),
        where("name", "==", joinGroupName),
      );
      const snap = await getDocs(q);

      if (snap.empty) {
        alert("Group not found! Make sure the name is exact.");
        return;
      }

      const groupDoc = snap.docs[0];
      const groupData = groupDoc.data();

      if (groupData.members.includes(auth.currentUser.uid)) {
        alert("You are already in this group!");
        return;
      }

      // Create request for Admin
      await addDoc(collection(db, "joinRequests"), {
        groupId: groupDoc.id,
        groupName: groupData.name,
        adminId: groupData.adminId,
        userId: auth.currentUser.uid,
        userNickname: myNickname,
      });

      alert("Request sent to Admin!");
      setJoinGroupName("");
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.primary }]}>
          DEAD-CHAT HUB
        </Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={{ color: "#FF4444", fontWeight: "bold" }}>LOGOUT</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* THEME PICKER */}
        <Text style={{ color: theme.text, marginBottom: 10 }}>
          Select Theme:
        </Text>
        <View style={styles.themeRow}>
          {Object.values(themes).map((t) => (
            <TouchableOpacity
              key={t.name}
              onPress={() => setTheme(t)}
              style={[styles.themeBtn, { backgroundColor: t.primary }]}
            >
              <Text style={{ fontSize: 10, fontWeight: "bold", color: "#000" }}>
                {t.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ADMIN SECTION: PENDING APPROVALS */}
        {requests.length > 0 && (
          <View style={[styles.adminPanel, { borderColor: theme.primary }]}>
            <Text
              style={{
                color: theme.primary,
                fontWeight: "bold",
                marginBottom: 10,
              }}
            >
              PENDING APPROVALS (Admin)
            </Text>
            {requests.map((req) => (
              <View key={req.id} style={styles.reqCard}>
                <Text style={{ color: "#FFF", flex: 1 }}>
                  {req.userNickname} → {req.groupName}
                </Text>
                <TouchableOpacity onPress={() => approveUser(req)}>
                  <Text style={{ color: theme.primary, fontWeight: "bold" }}>
                    APPROVE
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* JOIN GROUP SECTION */}
        <View style={[styles.inputGroup, { backgroundColor: theme.secondary }]}>
          <TextInput
            style={{ color: theme.text, flex: 1, height: 40 }}
            placeholder="Type Group Name to Join..."
            placeholderTextColor="#888"
            value={joinGroupName}
            onChangeText={setJoinGroupName}
          />
          <TouchableOpacity onPress={handleJoinRequest} style={styles.joinBtn}>
            <Text style={{ color: theme.primary, fontWeight: "bold" }}>
              JOIN
            </Text>
          </TouchableOpacity>
        </View>

        {/* GROUPS LIST */}
        <Text style={[styles.subtitle, { color: theme.text }]}>
          Your Groups
        </Text>
        {groups.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.groupItem, { backgroundColor: theme.secondary }]}
            onPress={() =>
              navigation.navigate("ChatScreen", {
                groupId: item.id,
                groupName: item.name,
              })
            }
          >
            <View>
              <Text
                style={{ color: theme.text, fontWeight: "bold", fontSize: 18 }}
              >
                {item.name}
              </Text>
              <Text style={{ color: "#888", fontSize: 12 }}>
                Admin: {item.adminNickname}
              </Text>
            </View>
            <Text style={{ color: theme.primary }}>Open →</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "bold" },
  themeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  themeBtn: {
    padding: 10,
    borderRadius: 8,
    width: "30%",
    alignItems: "center",
  },
  adminPanel: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: "#1A1A1A",
    borderWidth: 1,
    marginBottom: 20,
  },
  reqCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: "#333",
  },
  inputGroup: {
    flexDirection: "row",
    borderRadius: 10,
    paddingHorizontal: 15,
    alignItems: "center",
    marginBottom: 20,
  },
  joinBtn: { padding: 10 },
  subtitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  groupItem: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  createBtn: {
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 40,
  },
  createBtnText: { color: "#000", fontWeight: "bold", fontSize: 16 },
});
