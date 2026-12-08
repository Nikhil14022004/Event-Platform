import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE_NAME = "event_platform_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET environment variable is missing or too short.");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface SessionPayload {
  organizationId: string;
  email: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.organizationId !== "string" || typeof payload.email !== "string") {
      return null;
    }
    return {
      organizationId: payload.organizationId,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export type SafeOrganization = {
  id: string;
  name: string;
  email: string;
  phone: string;
  logoUrl: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
};

/**
 * Reads the current session cookie, verifies the JWT, and fetches the organization
 * from PostgreSQL. Returns null if unauthenticated, invalid, or deactivated.
 */
export async function getSessionOrganization(): Promise<SafeOrganization | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const org = await prisma.organization.findUnique({
    where: { id: payload.organizationId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logoUrl: true,
      description: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!org || !org.isActive) return null;
  return org;
}

/**
 * Server-side authorization guard for API routes.
 * Enforces that only authenticated, active organizations can access protected resources.
 */
export async function requireOrganization(): Promise<
  | { organization: SafeOrganization; errorResponse: null }
  | { organization: null; errorResponse: NextResponse }
> {
  const organization = await getSessionOrganization();
  if (!organization) {
    return {
      organization: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please log in." },
        { status: 401 }
      ),
    };
  }
  return { organization, errorResponse: null };
}
