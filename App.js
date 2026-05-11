import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { ThemeProvider, useTheme } from "./ThemeContext";

import ChatHome from "./ChatHome";
import ChatScreen from "./ChatScreen";
import CreateGroup from "./CreateGroup";
import LoginScreen from "./LoginScreen";
import ProfileSetup from "./ProfileSetup";

const Stack = createStackNavigator();

function AppNavigator() {
  const { width } = useWindowDimensions();
  const { theme } = useTheme();

  // If screen is wider than 600px (PC), show as phone. Otherwise, full screen.
  const isWeb = Platform.OS === "web" && width > 600;

  return (
    <View style={[styles.outerContainer, { backgroundColor: "#000" }]}>
      <View
        style={[
          styles.innerContainer,
          isWeb && styles.phoneFrame,
          { backgroundColor: theme.bg },
        ]}
      >
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="ProfileSetup" component={ProfileSetup} />
            <Stack.Screen name="ChatHome" component={ChatHome} />
            <Stack.Screen name="CreateGroup" component={CreateGroup} />
            <Stack.Screen name="ChatScreen" component={ChatScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  innerContainer: {
    flex: 1,
    width: "100%",
  },
  phoneFrame: {
    width: 450,
    maxHeight: 900,
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 8,
    borderColor: "#333",
    // Add a shadow to make it look like it's floating
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
});
