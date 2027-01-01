import React from "react";
import { useDeferredMount } from "@/shared/hooks/layout/useDeferredMount";

export function DeferredMount({ frames = 1, fallback = null, children }) {
  const mounted = useDeferredMount(frames);
  return mounted ? children : fallback;
}

export default DeferredMount;
