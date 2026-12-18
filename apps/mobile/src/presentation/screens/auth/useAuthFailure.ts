import { useState } from "react";
import type { AuthFailure } from "./authTypes";
import { useShake } from "./useShake";

export function useAuthFailure() {
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const { style: shakeStyle, shake } = useShake();

  function report(next: AuthFailure) {
    setFailure(next);
    shake();
  }

  function clear() {
    setFailure(null);
  }

  return { failure, shakeStyle, report, clear };
}
