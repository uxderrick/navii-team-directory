import { useEffect } from "react";

export function useDiscard(dirty: boolean, busy: boolean, close: () => void) {
  useEffect(() => {
    if (!dirty) return;
    const warnOnExit = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warnOnExit);
    return () => window.removeEventListener("beforeunload", warnOnExit);
  }, [dirty]);
  return function dismiss() {
    if (!busy && (!dirty || window.confirm("Discard unsaved profile changes?")))
      close();
  };
}
