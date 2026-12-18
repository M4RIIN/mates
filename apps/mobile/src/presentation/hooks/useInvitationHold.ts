import { useEffect, useRef, useState } from "react";
import { Easing, cancelAnimation, useSharedValue, withTiming } from "react-native-reanimated";
import { InvitationSafetyGate, invitationHoldDurationMs } from "@/domain/invitation/safety-gate";
import { haptics } from "@/shared/haptics";

const releaseDurationMs = 180;
const pulseStartDelayMs = 150;
const pulseEndDelayMs = 64;
const strongPulseThreshold = 0.6;

export function useInvitationHold(eligible: boolean) {
  const [isHolding, setIsHolding] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const safetyGate = useRef(new InvitationSafetyGate()).current;
  const holdProgress = useSharedValue(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdStartedAt = useRef<number | null>(null);
  const canArm = eligible && !isSending;
  const canLaunch = canArm;

  useEffect(() => () => {
    stopPulses();
    if (holdTimer.current !== null) clearTimeout(holdTimer.current);
  }, []);

  function stopPulses() {
    if (pulseTimer.current !== null) {
      clearTimeout(pulseTimer.current);
      pulseTimer.current = null;
    }
    holdStartedAt.current = null;
  }

  function schedulePulse() {
    if (holdStartedAt.current === null) return;
    const progress = Math.min(1, (Date.now() - holdStartedAt.current) / invitationHoldDurationMs);
    if (progress > strongPulseThreshold) haptics.press();
    else haptics.tap();
    pulseTimer.current = setTimeout(schedulePulse, Math.round(pulseStartDelayMs - progress * (pulseStartDelayMs - pulseEndDelayMs)));
  }

  function startPulses() {
    stopPulses();
    holdStartedAt.current = Date.now();
    schedulePulse();
  }

  function resetSafety() {
    if (holdTimer.current !== null) { clearTimeout(holdTimer.current); holdTimer.current = null; }
    cancelAnimation(holdProgress);
    stopPulses();
    safetyGate.reset();
    setIsHolding(false);
    holdProgress.value = 0;
  }

  function settleLaunch() {
    safetyGate.settle();
    setIsSending(false);
    resetSafety();
  }

  function confirmAccessibleSend() {
    if (!canLaunch || !safetyGate.open() || !safetyGate.confirmAccessible()) return false;
    setIsSending(true);
    return true;
  }

  function startHold(onComplete: () => void) {
    if (!canLaunch || holdTimer.current !== null || !safetyGate.open() || !safetyGate.beginHold(Date.now())) return;
    setIsHolding(true);
    holdProgress.value = withTiming(1, { duration: invitationHoldDurationMs, easing: Easing.linear });
    startPulses();
    holdTimer.current = setTimeout(() => {
      holdTimer.current = null;
      if (!safetyGate.finishHold(Date.now())) { resetSafety(); return; }
      setIsHolding(false);
      setIsSending(true);
      stopPulses();
      haptics.press();
      onComplete();
    }, invitationHoldDurationMs);
  }

  function stopHold() {
    safetyGate.cancelHold();
    setIsHolding(false);
    if (holdTimer.current === null) return;
    clearTimeout(holdTimer.current);
    holdTimer.current = null;
    stopPulses();
    holdProgress.value = withTiming(0, { duration: releaseDurationMs, easing: Easing.out(Easing.cubic) });
  }

  return {
    isHolding, isSending, holdProgress, canLaunch,
    resetSafety, settleLaunch, confirmAccessibleSend, startHold, stopHold
  };
}
