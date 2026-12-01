"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// Renders nothing on the server and during hydration, then the formatted
// current time. Avoids a server/client text mismatch.
export function Clock({ format }: { format: (now: Date) => string }) {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  return <>{mounted ? format(new Date()) : null}</>;
}
