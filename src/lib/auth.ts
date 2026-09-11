import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "default-secret-change-me"
);

export const SESSION_COOKIE = "auth-token";

export interface SessionPayload {
  authenticated: true;
}

export async function createSession(): Promise<string> {
  const token = await new SignJWT({ authenticated: true } satisfies SessionPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
  return token;
}

export function verifySession(token: string): Promise<SessionPayload | null> {
  return jwtVerify(token, SECRET)
    .then(({ payload }) => payload as unknown as SessionPayload)
    .catch(() => null);
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}