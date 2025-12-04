import { useState, useEffect } from "react";

/**
 * Dark mode tema yönetimi için custom hook
 */
export function useTheme() {
  const [darkMode, setDarkMode] = useState(() => {
    // localStorage'dan tema tercihini al
    const saved = localStorage.getItem("theme");
    return saved ? saved === "dark" : false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => setDarkMode((prev) => !prev);

  return { darkMode, toggleTheme };
}
