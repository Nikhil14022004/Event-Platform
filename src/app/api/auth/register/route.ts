import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie, signSessionToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validators/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid input data.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password, logoUrl, description } = parsed.data;

    const existing = await prisma.organization.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const organization = await prisma.organization.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        logoUrl,
        description,
      },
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

    const token = await signSessionToken({
      organizationId: organization.id,
      email: organization.email,
    });
    await setSessionCookie(token);

    return NextResponse.json({ organization }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Failed to register organization. Please try again." },
      { status: 500 }
    );
  }
}
