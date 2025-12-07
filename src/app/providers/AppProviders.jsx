import React from "react";
import { DataProvider } from "@/contexts/DataContext";

/**
 * App Providers
 * Wraps app with context providers
 *
 * DataProvider: Global state with LocalStorage caching
 */
export function AppProviders({ children }) {
  return <DataProvider>{children}</DataProvider>;
}

export default AppProviders;
