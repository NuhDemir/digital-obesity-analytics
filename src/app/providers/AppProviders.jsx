import React from "react";
import { StudyProvider } from "@/features/study";

/** Uygulama genelindeki sağlayıcılar tek yerde toplanır. */
export function AppProviders({ children }) {
  return <StudyProvider>{children}</StudyProvider>;
}
