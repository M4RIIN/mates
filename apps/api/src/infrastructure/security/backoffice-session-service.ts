import { jwtVerify, SignJWT } from "jose";

const audience = "backoffice";

export class BackofficeSessionService {
  private readonly secretKey: Uint8Array;

  constructor(secret: string, readonly lifetimeDays: number) {
    this.secretKey = new TextEncoder().encode(secret);
  }

  sign(accountId: string): Promise<string> {
    return new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(accountId)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime(`${this.lifetimeDays}d`)
      .sign(this.secretKey);
  }

  async verify(token: string): Promise<string | null> {
    try {
      const { payload } = await jwtVerify(token, this.secretKey, { audience });
      return typeof payload.sub === "string" ? payload.sub : null;
    } catch {
      return null;
    }
  }
}
