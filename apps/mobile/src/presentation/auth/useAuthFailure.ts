import { useState } from "react";
import type { AuthFailure } from "./authTypes";

export function useAuthFailure() {
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  return { failure, report: setFailure, clear: () => setFailure(null) };
}
