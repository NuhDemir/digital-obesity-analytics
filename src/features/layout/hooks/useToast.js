import { useCallback, useEffect, useState } from "react";

/** Tek seferde tek bildirim; süre dolunca kapanır. */
export function useToast(timeout = 6000) {
  const [message, setMessage] = useState(null);
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(null), timeout);
    return () => clearTimeout(t);
  }, [message, timeout]);
  return { message, show: setMessage, dismiss: useCallback(() => setMessage(null), []) };
}
