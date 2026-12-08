import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ADMIN_COOKIE_NAME = "event_platform_admin_session";
const ADMIN_SESSION_SECONDS = 60 * 60 * 24; // 24 hours

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET environment variable is missing or too short.");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(adminId: string, email: string): Promise<string> {
  return new SignJWT({ adminId, email, role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      payload.role !== "ADMIN" ||
      typeof payload.adminId !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { adminId: payload.adminId, email: payload.email };
  } catch {
    return null;
  }
}

export async function setAdminCookie(token: string) {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
}

export async function clearAdminCookie() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}

export async function getSessionAdmin() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyAdminToken(token);
  if (!payload) return null;

  return prisma.admin.findUnique({
    where: { id: payload.adminId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}

export async function requireAdmin() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}
