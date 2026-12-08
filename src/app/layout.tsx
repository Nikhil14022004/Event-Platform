import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventHub — Event Management & Registration Platform",
  description:
    "Create events, build custom landing pages, design dynamic registration forms, and manage participants effortlessly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
