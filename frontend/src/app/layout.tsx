import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediFlow — Intelligent Hospital Management System",
  description:
    "Production-Grade Multi-Tenant Healthcare SaaS & Total Quality Management (TQM) Platform. Developed by Lakshya Verma (2410302032).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-teal-500/20 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}
