"use client";

import { useEffect } from "react";
import { installEggs } from "@/lib/retro/eggs";

// Wires the home page's easter eggs (cat, Konami keycaps, visitor prompt) to the markup in page.tsx.
export function HomeEggs() {
  useEffect(() => installEggs(), []);
  return null;
}
