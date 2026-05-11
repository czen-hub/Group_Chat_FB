import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { ThemeProvider } from "./ThemeContext";

import ChatHome from "./ChatHome";
import ChatScreen from "./ChatScreen";
import CreateGroup from "./CreateGroup";
import LoginScreen from "./LoginScreen";
import ProfileSetup from "./ProfileSetup";

const Stack = createStackNavigator();

export default function App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ProfileSetup" component={ProfileSetup} />
          <Stack.Screen name="ChatHome" component={ChatHome} />
          <Stack.Screen name="CreateGroup" component={CreateGroup} />
          <Stack.Screen name="ChatScreen" component={ChatScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
