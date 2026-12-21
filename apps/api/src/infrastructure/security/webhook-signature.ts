import { createHmac, timingSafeEqual } from "node:crypto";

export function signWebhookBody(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function isWebhookSignatureValid(secret: string, rawBody: string, signature: string | undefined): boolean {
  if (signature === undefined || !/^[a-f0-9]{64}$/.test(signature)) return false;
  const expected = Buffer.from(signWebhookBody(secret, rawBody), "hex");
  const received = Buffer.from(signature, "hex");
  return timingSafeEqual(expected, received);
}
