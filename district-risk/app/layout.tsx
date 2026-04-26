import type { Metadata } from "next";
import "./globals.css";
import { ChatBubble } from "@/components/chat-bubble";
import { LangProvider } from "@/lib/lang-context";

export const metadata: Metadata = {
  title: "District Risk — Quote a storefront from a photo",
  description: "Continuous-underwriting commercial insurance for urban SMBs. Every mitigation step is locked in for your next renewal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <LangProvider>
          {children}
          <ChatBubble />
        </LangProvider>
      </body>
    </html>
  );
}
