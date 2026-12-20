import { useContext } from "react";
import { StudyContext } from "./StudyProvider";

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy, StudyProvider içinde kullanılmalı.");
  return ctx;
}
