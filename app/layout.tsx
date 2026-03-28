import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ChatProvider } from "@/lib/chat-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "XplainAI - See What You Can't Imagine",
  description:
    "Turn complex ideas into visual understanding through AI-powered animations inspired by mathematical beauty",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <ChatProvider>{children}</ChatProvider>
      </body>
    </html>
  );
}
