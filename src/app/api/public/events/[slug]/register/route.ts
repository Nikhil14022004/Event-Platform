import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { validateFormAnswers } from "@/lib/validators/form";
import { createDefaultFormSchema, FormField } from "@/types/event";
import { sendRegistrationConfirmationEmail } from "@/lib/email";

type RouteContext = { params: Promise<{ slug: string }> };

function extractParticipantSummary(
  fields: FormField[],
  formData: Record<string, unknown>
) {
  const emailField = fields.find((f) => f.type === "email") ?? fields.find((f) => f.name === "email");
  const phoneField = fields.find((f) => f.type === "phone") ?? fields.find((f) => f.name === "phone");
  const nameField =
    fields.find((f) => f.name === "fullName" || f.label.toLowerCase().includes("name")) ??
    fields.find((f) => f.type === "short_text");

  const name = String((nameField ? formData[nameField.name] : formData.fullName) ?? "Participant").trim();
  const email = String((emailField ? formData[emailField.name] : formData.email) ?? "").trim();
  const phoneRaw = phoneField ? formData[phoneField.name] : formData.phone;
  const phone = phoneRaw ? String(phoneRaw).trim() : null;

  return { name: name || "Participant", email, phone };
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { slug } = await context.params;

  try {
    const body = await req.json();
    const ticketCategoryId =
      typeof body?.ticketCategoryId === "string" ? body.ticketCategoryId : "";
    const formData =
      body?.formData && typeof body.formData === "object"
        ? (body.formData as Record<string, unknown>)
        : {};

    if (!ticketCategoryId) {
      return NextResponse.json(
        { error: "Please select a ticket category." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        organization: { select: { name: true, isActive: true } },
        ticketCategories: true,
      },
    });

    if (!event || event.isTakenDown || !event.organization.isActive) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    if (event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "This event is not currently accepting registrations." },
        { status: 400 }
      );
    }

    const now = new Date();
    if (event.registrationStart && now < new Date(event.registrationStart)) {
      return NextResponse.json(
        { error: "Registrations have not opened yet." },
        { status: 400 }
      );
    }
    if (event.registrationEnd && now > new Date(event.registrationEnd)) {
      return NextResponse.json(
        { error: "Registration deadline has passed." },
        { status: 400 }
      );
    }

    const fields =
      (event.formSchema as unknown as FormField[] | null) ?? createDefaultFormSchema();
    const fieldErrors = validateFormAnswers(fields, formData);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please fix the form validation errors.", fieldErrors },
        { status: 400 }
      );
    }

    const selectedCategory = event.ticketCategories.find(
      (c) => c.id === ticketCategoryId
    );
    if (!selectedCategory) {
      return NextResponse.json(
        { error: "Invalid ticket category selected." },
        { status: 400 }
      );
    }

    const { name, email, phone } = extractParticipantSummary(fields, formData);
    if (!email) {
      return NextResponse.json(
        { error: "A valid email address is required for registration." },
        { status: 400 }
      );
    }

    const registrationCode = `REG-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const registration = await prisma.$transaction(async (tx) => {
      // Check overall event capacity inside transaction
      if (event.maxRegistrations !== null) {
        const currentTotal = await tx.registration.count({
          where: { eventId: event.id, status: "CONFIRMED" },
        });
        if (currentTotal >= event.maxRegistrations) {
          throw new Error("EVENT_FULL");
        }
      }

      // Atomically increment category registeredCount only if seats remain
      const updatedCat = await tx.ticketCategory.updateMany({
        where: {
          id: selectedCategory.id,
          eventId: event.id,
          registeredCount: { lt: selectedCategory.quantity },
        },
        data: {
          registeredCount: { increment: 1 },
        },
      });

      if (updatedCat.count === 0) {
        throw new Error("CATEGORY_SOLD_OUT");
      }

      return tx.registration.create({
        data: {
          registrationCode,
          eventId: event.id,
          ticketCategoryId: selectedCategory.id,
          participantName: name,
          participantEmail: email,
          participantPhone: phone,
          formData: formData as Prisma.InputJsonValue,
        },
        include: {
          ticketCategory: { select: { name: true } },
        },
      });
    });

    // Send confirmation email (non-blocking if SMTP fails)
    await sendRegistrationConfirmationEmail({
      to: email,
      participantName: name,
      eventName: event.name,
      eventDate: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      mode: event.mode,
      ticketName: registration.ticketCategory.name,
      registrationCode: registration.registrationCode,
      organizationName: event.organization.name,
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "EVENT_FULL") {
      return NextResponse.json(
        { error: "Maximum event capacity has been reached." },
        { status: 409 }
      );
    }
    if (err instanceof Error && err.message === "CATEGORY_SOLD_OUT") {
      return NextResponse.json(
        { error: "Selected ticket category is sold out." },
        { status: 409 }
      );
    }
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Failed to complete registration." },
      { status: 500 }
    );
  }
}
