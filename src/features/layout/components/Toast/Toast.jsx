import React from "react";
import { Icon } from "@/shared/ui";
import "./toast.css";

export function Toast({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" aria-label="Bildirimi kapat" onClick={onDismiss}>
        <Icon name="close" />
      </button>
    </div>
  );
}
