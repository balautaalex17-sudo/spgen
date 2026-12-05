"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False on the server and while hydrating, true once the client state can be read. */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
