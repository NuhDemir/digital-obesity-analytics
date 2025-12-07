import React from "react";
import { AppRouter } from "./app/router/AppRouter";
import { AppProviders } from "./app/providers/AppProviders";

/**
 * Digital Obesity Analytics
 * Root application component
 * Refactored to <50 lines with feature-driven architecture
 */
export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
