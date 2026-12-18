import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useEffect, useRef, useState } from "react";
import type { GuestResponseDto, SharedInvitationDto } from "@mates/shared";
import { isInvitationOpen } from "@mates/shared";
import { getAnalyticsBrowserId } from "@/infrastructure/storage/analytics-browser-id";
import { useApiClient } from "@/presentation/hooks/useApiClient";
import { getErrorMessage } from "@/presentation/hooks/useErrorMessage";
import { haptics } from "@/shared/haptics";

const keyPattern = /^[a-f0-9]{64}$/;
const minNameLength = 2;

async function loadOrCreateGuestKey(invitationId: string) {
  const storageKey = `mates:guest-response:${invitationId}`;
  const stored = await AsyncStorage.getItem(storageKey);
  if (stored !== null && keyPattern.test(stored)) return stored;
  const created = Array.from(await Crypto.getRandomBytesAsync(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
  await AsyncStorage.setItem(storageKey, created);
  return created;
}

export function useGuestResponse(token: string, invitation: SharedInvitationDto | undefined, onSaved: () => void) {
  const api = useApiClient();
  const invitationId = invitation?.id;
  const [guestKey, setGuestKey] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [response, setResponse] = useState<GuestResponseDto | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingIdentity, setLoadingIdentity] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const inFlight = useRef(false);

  useEffect(() => {
    let disposed = false;
    setGuestKey(null);
    setResponse(null);
    setName("");
    setEditing(false);
    setError(null);
    setLoadingIdentity(true);
    if (invitationId === undefined) return;

    async function restore(id: string) {
      try {
        const key = await loadOrCreateGuestKey(id);
        const previous = await api.getGuestResponse(token, key);
        if (disposed) return;
        setGuestKey(key);
        setResponse(previous);
        setName(previous?.name ?? "");
      } catch (failure: unknown) {
        if (!disposed) setError(`Impossible de retrouver ou mémoriser ta réponse : ${getErrorMessage(failure)}`);
      } finally {
        if (!disposed) setLoadingIdentity(false);
      }
    }

    void restore(invitationId);
    return () => { disposed = true; };
  }, [invitationId, token, api, attempt]);

  async function submit(status: "yes" | "no") {
    const stillOpen = invitation !== undefined && !invitation.closed && isInvitationOpen(invitation);
    if (guestKey === null || inFlight.current || name.trim().length < minNameLength || !stillOpen) return;
    inFlight.current = true;
    setSaving(true);
    setError(null);
    try {
      const analyticsBrowserId = await getAnalyticsBrowserId();
      const saved = await api.respondAsGuest(token, { guestKey, name: name.trim(), status, ...(analyticsBrowserId !== undefined ? { analyticsBrowserId } : {}) });
      setResponse(saved);
      setName(saved.name);
      setEditing(false);
      haptics.success();
    } catch (failure: unknown) {
      haptics.error();
      setError(getErrorMessage(failure));
    } finally {
      inFlight.current = false;
      setSaving(false);
      onSaved();
    }
  }

  return {
    guestKey, name, setName, response, editing, startEditing: () => setEditing(true), error, loadingIdentity, saving,
    nameTooShort: name.trim().length < minNameLength, retryIdentity: () => setAttempt((value) => value + 1), submit
  };
}
