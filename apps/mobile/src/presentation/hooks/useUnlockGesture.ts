import { useEffect, useMemo, useRef } from "react";
import { Animated, PanResponder } from "react-native";
import { shouldOpenInvitationCover } from "@/domain/invitation/safety-gate";

type UnlockGestureInput = {
  revision: number;
  armed: boolean;
  ready: boolean;
  sending: boolean;
  travel: number;
  reduceMotion: boolean;
  onOpen: () => void;
};

const springConfig = { tension: 110, friction: 18, useNativeDriver: true } as const;

export function useUnlockGesture({ revision, armed, ready, sending, travel, reduceMotion, onOpen }: UnlockGestureInput) {
  const cover = useRef(new Animated.Value(0)).current;
  const opening = useRef(false);
  const latest = useRef({ revision, ready, sending, onOpen });
  latest.current = { revision, ready, sending, onOpen };
  const gestureRevision = useRef(revision);

  useEffect(() => {
    cover.stopAnimation();
    opening.current = false;
    if (reduceMotion) cover.setValue(armed ? 1 : 0);
    else Animated.spring(cover, { toValue: armed ? 1 : 0, ...springConfig }).start();
  }, [revision, armed, ready, sending, reduceMotion, cover]);

  const panHandlers = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => ready && !armed && !sending && !opening.current,
    onMoveShouldSetPanResponder: (_, gesture) => ready && !armed && !sending && !opening.current && gesture.dx > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderGrant: () => { gestureRevision.current = latest.current.revision; cover.stopAnimation(); },
    onPanResponderTerminationRequest: (_, gesture) => Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderMove: (_, gesture) => {
      if (!opening.current && gestureRevision.current === latest.current.revision) cover.setValue(Math.max(0, Math.min(1, gesture.dx / travel)));
    },
    onPanResponderRelease: (_, gesture) => {
      const complete = gestureRevision.current === latest.current.revision && latest.current.ready && !latest.current.sending && shouldOpenInvitationCover(gesture.dx, travel);
      opening.current = complete;
      const done = ({ finished }: { finished: boolean }) => {
        opening.current = false;
        if (finished && complete && gestureRevision.current === latest.current.revision && latest.current.ready && !latest.current.sending) latest.current.onOpen();
      };
      if (reduceMotion) { cover.setValue(complete ? 1 : 0); done({ finished: true }); }
      else Animated.spring(cover, { toValue: complete ? 1 : 0, ...springConfig }).start(done);
    },
    onPanResponderTerminate: () => { opening.current = false; Animated.spring(cover, { toValue: 0, useNativeDriver: true }).start(); }
  }).panHandlers, [ready, armed, sending, travel, reduceMotion, cover]);

  return { cover, panHandlers };
}
