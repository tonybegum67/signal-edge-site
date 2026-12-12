"use client";

import { useEffect, useRef } from "react";

// Hidden field holding when the form appeared on screen. Set after load, so a cached page
// never carries a stale time, and again whenever React clears the form after sending.
// The server turns away forms sent back too fast to be typed.
export function FormTimer() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const input = ref.current;
    if (!input) return;
    const stamp = () => {
      input.value = String(Date.now());
    };
    stamp();
    // A reset clears the field after the event, so stamp it again just after.
    const onReset = () => setTimeout(stamp, 0);
    input.form?.addEventListener("reset", onReset);
    return () => input.form?.removeEventListener("reset", onReset);
  }, []);
  return <input ref={ref} type="hidden" name="started" defaultValue="" />;
}
