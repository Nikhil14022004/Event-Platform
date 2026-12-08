import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/DashboardHeader";
import { FormBuilder } from "@/components/FormBuilder";
import { EventWorkspaceNav } from "@/components/EventWorkspaceNav";
import { createDefaultFormSchema, FormField } from "@/types/event";

export default async function EventFormBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const organization = await getSessionOrganization();
  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
  });

  if (!event || event.organizationId !== organization.id) {
    notFound();
  }

  const initialFields =
    (event.formSchema as unknown as FormField[] | null) ?? createDefaultFormSchema();

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {event.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Dynamic Registration Form Builder
          </h1>
          <p className="text-sm text-slate-600">
            Configure the fields, options, and validation rules participants must complete when
            registering.
          </p>
        </div>

        <EventWorkspaceNav eventId={event.id} activeTab="form" />

        <FormBuilder eventId={event.id} initialFields={initialFields} />
      </main>
    </div>
  );
}
