"use client";

import { Download, Printer } from "lucide-react";

interface TicketPassCardProps {
  qrDataUrl: string;
  registrationCode: string;
  participantName: string;
  eventName: string;
  ticketName: string;
}

export function TicketPassCard({
  qrDataUrl,
  registrationCode,
  participantName,
  eventName,
  ticketName,
}: TicketPassCardProps) {
  function handleDownloadQr() {
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${registrationCode}-ticket-qr.png`;
    link.click();
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col items-center gap-4">
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <img
          src={qrDataUrl}
          alt={`QR Ticket for ${registrationCode}`}
          className="h-40 w-40"
        />
      </div>
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {eventName} • {ticketName}
        </p>
        <p className="text-sm font-bold text-slate-900 mt-0.5">{participantName}</p>
        <p className="text-xs font-mono text-indigo-600 mt-0.5">{registrationCode}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 print:hidden">
        <button
          type="button"
          onClick={handleDownloadQr}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Download QR Ticket
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          Print Pass
        </button>
      </div>
    </div>
  );
}
