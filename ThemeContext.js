import { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export const themes = {
  dark: {
    name: "Dark",
    bg: "#121212",
    text: "#FFFFFF",
    primary: "#00D1FF",
    secondary: "#333333",
  },
  light: {
    name: "Light",
    bg: "#F5F5F5",
    text: "#000000",
    primary: "#007AFF",
    secondary: "#E0E0E0",
  },
  neon: {
    name: "Neon",
    bg: "#000000",
    text: "#00FF41",
    primary: "#FF00FF",
    secondary: "#1A1A1A",
  },
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(themes.dark);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
