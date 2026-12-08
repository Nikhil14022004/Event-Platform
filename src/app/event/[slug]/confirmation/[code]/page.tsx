import { notFound } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { CheckCircle2, Calendar, Clock, MapPin, Ticket, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { TicketPassCard } from "@/components/TicketPassCard";

export const dynamic = "force-dynamic";

export default async function RegistrationConfirmationPage({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}) {
  const { slug, code } = await params;

  const registration = await prisma.registration.findUnique({
    where: { registrationCode: code },
    include: {
      event: {
        include: {
          organization: { select: { name: true } },
        },
      },
      ticketCategory: { select: { name: true } },
    },
  });

  if (!registration || registration.event.slug !== slug) {
    notFound();
  }

  const qrPayload = JSON.stringify({
    registrationCode: registration.registrationCode,
    eventSlug: slug,
    ticket: registration.ticketCategory.name,
    participant: registration.participantName,
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 320,
    margin: 2,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const formattedDate = new Date(registration.event.date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Registration Confirmed!</h1>
          <p className="text-sm text-slate-600">
            Thank you, <strong>{registration.participantName}</strong>. A confirmation email
            has been sent to <strong>{registration.participantEmail}</strong>.
          </p>
        </div>

        <TicketPassCard
          qrDataUrl={qrDataUrl}
          registrationCode={registration.registrationCode}
          participantName={registration.participantName}
          eventName={registration.event.name}
          ticketName={registration.ticketCategory.name}
        />

        <div className="border-t border-b border-slate-100 py-4 space-y-2.5 text-sm text-slate-700">
          <p className="font-bold text-base text-slate-900">{registration.event.name}</p>
          <p className="flex items-center gap-2">
            <Ticket className="h-4 w-4 text-indigo-600" />
            Ticket: <strong>{registration.ticketCategory.name}</strong> (Free)
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600" />
            {formattedDate}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-600" />
            {registration.event.startTime} – {registration.event.endTime}
          </p>
          {registration.event.venue && (
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-indigo-600" />
              {registration.event.venue}
            </p>
          )}
        </div>

        <div className="flex justify-center print:hidden">
          <Link
            href={`/event/${slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Event Page
          </Link>
        </div>
      </div>
    </div>
  );
}
