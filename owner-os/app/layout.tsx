import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Owner-OS — The AI operating system for studios, salons & boutiques",
  description: "Inventory, members, marketing, and back-office on autopilot. Built for the 6M SMBs Toast doesn't serve.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased" suppressHydrationWarning>{children}</body>
    </html>
  );
}
